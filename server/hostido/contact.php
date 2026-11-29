<?php

declare(strict_types=1);

use PHPMailer\PHPMailer\PHPMailer;

const CONTACT_EMAIL = 'kontakt@abramowicz.dev';
const ALLOWED_ORIGINS = ['https://abramowicz.dev', 'https://www.abramowicz.dev'];

function respond(int $status, bool $ok = false): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode(['ok' => $ok]);
    exit;
}

function postField(string $name): string
{
    $value = $_POST[$name] ?? '';
    if (!is_string($value)) {
        respond(422);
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

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(405);
}
if (!in_array($_SERVER['HTTP_ORIGIN'] ?? '', ALLOWED_ORIGINS, true)) {
    respond(403);
}
if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 32768) {
    respond(413);
}
if (postField('_gotcha') !== '') {
    respond(200, true);
}

$name = postField('name');
$phone = postField('phone');
$email = postField('email');
$message = postField('message');
$digits = strlen(preg_replace('/\D/', '', $phone));
if (!validText($name, 100) || !validText($message, 5000)
    || strlen($email) > 254 || !filter_var($email, FILTER_VALIDATE_EMAIL)
    || ($phone !== '' && (strlen($phone) > 30 || preg_match('/\A\+?[0-9\s().-]+\z/', $phone) !== 1
        || $digits < 7 || $digits > 15))) {
    respond(422);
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
    $mail->setFrom(CONTACT_EMAIL, 'Portfolio Abramowicz.dev');
    $mail->addAddress(CONTACT_EMAIL);
    $mail->addReplyTo($email);
    $mail->Subject = 'Nowa wiadomość z portfolio';
    $mail->Body = "Imię: {$name}\nE-mail: {$email}\nTelefon: {$phone}\n\n{$message}";
    $mail->send();
    respond(200, true);
} catch (Throwable $error) {
    error_log('Portfolio contact delivery failed: ' . get_class($error));
    respond(502);
}
