export function clamp(value: number, min: number, max: number) {
    return Math.max(min, Math.min(max, value));
}
export function clampAbsolute(value: number, max: number): number {
    const maxAbsolute = Math.abs(max);
    return clamp(value, -1 * maxAbsolute, maxAbsolute)
}
export function degreesToRadians(degrees: number) {
    return degrees * Math.PI / 180;
}
export function radiansToDegrees(radians: number) {
    return radians * 180 / Math.PI;
}
export function cartesianRadiansToSvgDegrees(radians: number): number {
    return -1 * radiansToDegrees(radians);
}
export function mod(num: number, modulus: number): number {
    return ((num % modulus) + modulus) % modulus;
}
export function zeroIfSignsDiffer(base: number, target: number): number {
    return Math.sign(base) === Math.sign(target) ? target : 0;
}