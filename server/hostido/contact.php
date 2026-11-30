<?php

declare(strict_types=1);

use PHPMailer\PHPMailer\PHPMailer;

const CONTACT_EMAIL = 'kontakt@abramowicz.dev';
const ALLOWED_ORIGINS = ['https://abramowicz.dev', 'https://www.abramowicz.dev', 'https://przemekabramowicz.github.io'];

function respond(int $status, array $fields = []): never
{
    $ok = $status === 200;
    http_response_code($status);
    header('Cache-Control: no-store');
    $accept = $_SERVER['HTTP_ACCEPT'] ?? '';
    if (str_contains($accept, 'text/html') && !str_contains($accept, 'application/json')) {
        header('Content-Type: text/html; charset=utf-8');
        header('X-Robots-Tag: noindex');
        $title = $ok ? 'Zapytanie zostało przyjęte' : 'Nie udało się wysłać zapytania';
        $message = match ($status) {
            200 => 'Dziękuję. Odpowiem na podany adres e-mail.',
            413, 422 => 'Sprawdź dane formularza i spróbuj ponownie.',
            429 => 'Zbyt wiele prób. Poczekaj lub skontaktuj się e-mailem.',
            default => 'Spróbuj ponownie lub skontaktuj się e-mailem.',
        };
        echo '<!doctype html><html lang="pl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            . "<title>{$title}</title><main><h1>{$title}</h1><p>{$message}</p>"
            . '<p><a href="/#formularz">Wróć do kontaktu</a> · <a href="mailto:' . CONTACT_EMAIL . '">Napisz e-mailem</a></p></main></html>';
    } else {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($fields ? ['ok' => $ok, 'fields' => $fields] : ['ok' => $ok]);
    }
    exit;
}

function postField(string $name): string
{
    $value = $_POST[$name] ?? '';
    if (!is_string($value)) {
        respond(422, [$name]);
    }
    return trim($value);
}

function validText(string $value, int $maxLength): bool
{
    return $value !== '' && preg_match('/\A.{1,' . $maxLength . '}\z/su', $value) === 1;
}

function reserveSend(string $file, string $client): bool
{
    $handle = @fopen($file, 'c+');
    if ($handle === false) {
        throw new RuntimeException('Cannot open contact rate limit file.');
    }

    try {
        if (!flock($handle, LOCK_EX)) {
            throw new RuntimeException('Cannot lock contact rate limit file.');
        }

        $saved = stream_get_contents($handle);
        $attempts = $saved === '' ? [] : json_decode($saved, true, 512, JSON_THROW_ON_ERROR);
        $now = time();
        $attempts = array_values(array_filter($attempts, static fn(array $attempt): bool => $attempt['time'] > $now - 86400));
        $recentFromClient = array_filter($attempts, static fn(array $attempt): bool =>
            $attempt['client'] === $client && $attempt['time'] > $now - 900
        );
        if (count($attempts) >= 60 || count($recentFromClient) >= 5) {
            return false;
        }

        $attempts[] = ['time' => $now, 'client' => $client];
        $data = json_encode($attempts, JSON_THROW_ON_ERROR);
        if (!rewind($handle) || fwrite($handle, $data) !== strlen($data)
            || !ftruncate($handle, strlen($data)) || !fflush($handle)) {
            throw new RuntimeException('Cannot save contact rate limit file.');
        }
        return true;
    } finally {
        fclose($handle);
    }
}

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$allowedOrigin = in_array($origin, ALLOWED_ORIGINS, true);
header('Vary: Origin');
if ($allowedOrigin) {
    header('Access-Control-Allow-Origin: ' . $origin);
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(405);
}
if (!$allowedOrigin) {
    respond(403);
}
if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 32768) {
    respond(413);
}
if (postField('_gotcha') !== '') {
    respond(422);
}

$name = postField('name');
$phone = postField('phone');
$email = postField('email');
$message = postField('message');
$digits = strlen(preg_replace('/\D/', '', $phone));
$validation = [
    'name' => validText($name, 100),
    'phone' => $phone === '' || (strlen($phone) <= 30 && preg_match('/\A\+?[0-9\s().-]+\z/', $phone) === 1 && $digits >= 7 && $digits <= 15),
    'email' => strlen($email) <= 254 && filter_var($email, FILTER_VALIDATE_EMAIL) !== false,
    'message' => validText($message, 5000),
];
$invalidFields = array_keys(array_filter($validation, static fn(bool $valid): bool => !$valid));
if ($invalidFields) {
    respond(422, $invalidFields);
}

$privateDir = dirname(__DIR__) . '/portfolio-contact';
$passwordFile = $privateDir . '/smtp-password';
$autoload = $privateDir . '/vendor/autoload.php';
if (!is_file($autoload)) {
    respond(503);
}
$password = @file_get_contents($passwordFile);
if ($password === false || ($password = rtrim($password, "\r\n")) === '') {
    respond(503);
}

try {
    $client = hash_hmac('sha256', $_SERVER['REMOTE_ADDR'] ?? '', $password);
    if (!reserveSend($privateDir . '/contact-limits.json', $client)) {
        header('Retry-After: 900');
        respond(429);
    }

    require $autoload;
    $mail = new PHPMailer(true);
    $mail->isSMTP();
    $mail->Host = 'host822958.hostido.net.pl';
    $mail->Port = 587;
    $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
    $mail->SMTPAuth = true;
    $mail->Username = CONTACT_EMAIL;
    $mail->Password = $password;
    $mail->Timeout = 8;
    $mail->CharSet = PHPMailer::CHARSET_UTF8;
    $mail->setFrom(CONTACT_EMAIL, 'Abramowicz.dev');
    $mail->addAddress(CONTACT_EMAIL);
    $mail->addReplyTo($email);
    $mail->Subject = 'Nowe zapytanie ze strony';
    $phoneLine = $phone === '' ? '' : "Telefon: {$phone}\n";
    $mail->Body = "Imię: {$name}\n{$phoneLine}E-mail: {$email}\n\n{$message}";
    if (!$mail->send()) {
        respond(502);
    }
    respond(200);
} catch (Throwable $error) {
    error_log('Portfolio contact delivery failed: ' . get_class($error));
    respond(502);
}
