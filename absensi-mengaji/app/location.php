<?php

declare(strict_types=1);

function coordinate(string $value, int $limit): float
{
    if (!is_numeric($value) || !is_finite((float) $value) || abs((float) $value) > $limit) {
        throw new InputError('Ambil lokasi GPS sebelum mengirim presensi.');
    }
    return round((float) $value, 6);
}

function mapLink(float $lat, float $lng): string
{
    return 'https://www.google.com/maps/search/?api=1&query=' . rawurlencode(sprintf('%.6F,%.6F', $lat, $lng));
}

function reverseGeocodingEnabled(): bool
{
    return setting('geoapify_key', '') !== '' && function_exists('curl_init');
}

function recentLocation(float $lat, float $lng): ?string
{
    $lookup = $_SESSION['location_lookup'] ?? [];
    if (($lookup['lat'] ?? null) === $lat && ($lookup['lng'] ?? null) === $lng
        && $lookup['time'] >= time() - 300) {
        return $lookup['name'];
    }
    return null;
}

function reverseLocation(): never
{
    header('Content-Type: application/json; charset=UTF-8');
    try {
        $lat = coordinate(field($_POST, 'latitude'), 90);
        $lng = coordinate(field($_POST, 'longitude'), 180);
    } catch (InputError) {
        http_response_code(400);
        echo '{"name":null}';
        exit;
    }

    $name = recentLocation($lat, $lng);
    $now = time();
    if ($name === null && reverseGeocodingEnabled() && ($_SESSION['location_lookup']['time'] ?? 0) <= $now - 3) {
        $query = http_build_query([
            'lat' => sprintf('%.6F', $lat),
            'lon' => sprintf('%.6F', $lng),
            'lang' => 'id',
            'limit' => 1,
            'format' => 'json',
            'apiKey' => setting('geoapify_key', ''),
        ]);
        $request = curl_init('https://api.geoapify.com/v1/geocode/reverse?' . $query);
        curl_setopt_array($request, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CONNECTTIMEOUT_MS => 1800,
            CURLOPT_TIMEOUT_MS => 4000,
        ]);
        $body = curl_exec($request);
        if (is_string($body) && curl_getinfo($request, CURLINFO_RESPONSE_CODE) === 200) {
            $response = json_decode($body, true);
            $address = $response['results'][0]['formatted'] ?? null;
            if (is_string($address)) {
                $address = trim(preg_replace('/\s+/u', ' ', $address) ?? '');
                if (preg_match('/\A[^\p{C}]{2,240}\z/u', $address)) {
                    $name = $address;
                }
            }
        }
        curl_close($request);
        $_SESSION['location_lookup'] = ['lat' => $lat, 'lng' => $lng, 'time' => $now, 'name' => $name];
    }
    echo json_encode(['name' => $name], JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}
