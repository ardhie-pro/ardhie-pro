<?php

declare(strict_types=1);

const LOCATION_GEOAPIFY = 1;
const LOCATION_BOUNDARIES = 2;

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

function namedLocation(string $value): ?string
{
    if (!preg_match('/\A[^\p{C}]{2,240}\z/u', $value)
        || !preg_match('/\p{L}/u', $value)
        || preg_match('/[+-]?\d{1,3}\.\d+\h*[,;]\h*[+-]?\d{1,3}\.\d+/u', $value)) {
        return null;
    }
    return $value;
}

function reverseGeocodingEnabled(): bool
{
    return setting('geoapify_key', '') !== '' && function_exists('curl_init');
}

function recentLocation(float $lat, float $lng): ?array
{
    $lookup = $_SESSION['location_lookup'] ?? [];
    if (($lookup['lat'] ?? null) === $lat && ($lookup['lng'] ?? null) === $lng
        && $lookup['time'] >= time() - 300) {
        return ($lookup['name'] ?? null) !== null ? $lookup : null;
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

    $lookup = recentLocation($lat, $lng);
    $now = time();
    if ($lookup === null && ($_SESSION['location_lookup']['time'] ?? 0) <= $now - 2) {
        $address = reverseGeocodingEnabled() ? geoapifyAddress($lat, $lng) : null;
        $lookup = [
            'lat' => $lat,
            'lng' => $lng,
            'time' => $now,
            'name' => $address ?? boundaryName($lat, $lng),
            'source' => $address !== null ? LOCATION_GEOAPIFY : LOCATION_BOUNDARIES,
        ];
        $_SESSION['location_lookup'] = $lookup;
    }
    echo json_encode(['name' => $lookup['name'] ?? null], JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function geoapifyAddress(float $lat, float $lng): ?string
{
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
    $status = curl_getinfo($request, CURLINFO_RESPONSE_CODE);
    curl_close($request);
    if (!is_string($body) || $status !== 200) {
        return null;
    }
    $response = json_decode($body, true);
    $address = $response['results'][0]['formatted'] ?? null;
    return is_string($address) ? namedLocation(trim(preg_replace('/\s+/u', ' ', $address) ?? '')) : null;
}

function boundaryName(float $lat, float $lng): ?string
{
    $file = gzopen(__DIR__ . '/data/indonesia-wilayah.jsonl.gz', 'rb');
    if ($file === false) {
        throw new RuntimeException('Data wilayah Indonesia tidak dapat dibuka.');
    }
    try {
        while (($line = gzgets($file)) !== false) {
            $area = json_decode($line, true, 512, JSON_THROW_ON_ERROR);
            foreach ($area['polygons'] as $polygon) {
                [$west, $south, $east, $north] = $polygon['bounds'];
                if ($lng < $west || $lng > $east || $lat < $south || $lat > $north) {
                    continue;
                }
                $inside = false;
                foreach ($polygon['rings'] as $ring) {
                    if (pointInRing($lng, $lat, $ring)) {
                        $inside = !$inside;
                    }
                }
                if ($inside) {
                    return namedLocation($area['name']);
                }
            }
        }
    } finally {
        gzclose($file);
    }
    return null;
}

function pointInRing(float $lng, float $lat, array $ring): bool
{
    $inside = false;
    [$lastLng, $lastLat] = $ring[count($ring) - 1];
    foreach ($ring as [$nextLng, $nextLat]) {
        if (($nextLat > $lat) !== ($lastLat > $lat)
            && $lng < $nextLng + ($lastLng - $nextLng) * ($lat - $nextLat) / ($lastLat - $nextLat)) {
            $inside = !$inside;
        }
        [$lastLng, $lastLat] = [$nextLng, $nextLat];
    }
    return $inside;
}
