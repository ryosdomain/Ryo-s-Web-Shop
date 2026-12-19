// Side-effect import. Makes Three.js colours behave like the original prototype
// (no automatic sRGB conversion) so the pastel palette looks exactly as designed.
import { ColorManagement } from "three";
ColorManagement.enabled = false;
export {};
