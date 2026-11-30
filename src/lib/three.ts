/**
 * The parts of three.js used by the site's 3D components
 * (HapticMatrixAnimation, CustomMeshBackground).
 *
 * Those components load this module on demand with `import('@/lib/three')`,
 * which keeps three.js out of the initial page download. Importing from here
 * rather than from 'three' directly lets the bundler drop the parts of
 * three.js the site never uses: a bare `import('three')` pulls in all of it.
 *
 * To use another three.js class or constant, add it to this list.
 */
export {
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  CircleGeometry,
  Clock,
  Color,
  ColorManagement,
  DoubleSide,
  Float32BufferAttribute,
  Fog,
  Group,
  Line,
  LinearSRGBColorSpace,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Plane,
  PlaneGeometry,
  Points,
  PointsMaterial,
  Raycaster,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three'
