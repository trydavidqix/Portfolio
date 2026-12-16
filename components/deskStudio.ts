import {
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  Vector2,
  WebGLRenderTarget,
  OrthographicCamera,
  ShaderMaterial,
  LinearMipmapLinearFilter,
  SRGBColorSpace,
  type PerspectiveCamera,
  type Scene,
  type WebGLRenderer,
  MathUtils,
} from "three";
import { paint } from "./nitroSurfaces";

// All the light washes and surface grain are local, repeatable textures.
function grain(ctx: CanvasRenderingContext2D, strength: number) {
  const { width: w, height: h } = ctx.canvas;
  const pixels = ctx.getImageData(0, 0, w, h);
  let seed = 8735;
  for (let i = 0; i < pixels.data.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
    const value = (seed / 2147483648) * strength;
    for (let n = 0; n < 3; n++) pixels.data[i + n] += value;
  }
  ctx.putImageData(pixels, 0, 0);
}

function pool(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, shade: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(w, h);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, shade);
  g.addColorStop(1, "transparent");
  ctx.fillStyle = g;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}

export function studioRoom(root: Group) {
  const wall = paint(2544, 1450, (ctx) => {
    ctx.fillStyle = "#101010";
    ctx.fillRect(0, 0, 2544, 1450);
    pool(ctx, 1272, 883, 760, 530, "#616161");
    pool(ctx, 1272, 968, 593, 170, "#b6b6b6");
    pool(ctx, 1272, 700, 400, 280, "#d1d1d1");
    pool(ctx, 1272, 1200, 716, 245, "#575757");
    for (const sign of [-1, 1]) {
      const x = 1272 + sign * 500;
      for (let j = 0; j < 39; j++) {
        const left = x + sign * j * 21;
        ctx.save();
        ctx.translate(left, 0);
        ctx.scale(sign, 1);
        ctx.fillStyle = "#000000cb";
        ctx.fillRect(0, 0, 21, 1450);
        const grad = ctx.createLinearGradient(2, 0, 17, 0);
        grad.addColorStop(0, "#ffffff55");
        grad.addColorStop(0.13, "#ffffff1d");
        grad.addColorStop(0.9, "#ffffff11");
        grad.addColorStop(1, "#0000004a");
        ctx.fillStyle = grad;
        ctx.fillRect(2, 0, 15, 1450);
        ctx.restore();
      }
      pool(ctx, x, 941, 338, 497, "#0404047a");
      pool(ctx, x, 978, 34, 530, "#ffffff49");
      ctx.fillStyle = "#ffffff99";
      ctx.fillRect(x - 1, 520, 2, 896);
    }
    const falloff = ctx.createLinearGradient(0, 0, 0, 1450);
    falloff.addColorStop(0, "#010101");
    falloff.addColorStop(0.31, "#080808f9");
    falloff.addColorStop(0.51, "#00000000");
    falloff.addColorStop(0.83, "#00000005");
    falloff.addColorStop(1, "#020202eb");
    ctx.fillStyle = falloff;
    ctx.fillRect(0, 0, 2544, 1450);
    grain(ctx, 5);
  });
  const back = new Mesh(new PlaneGeometry(480, 274), new MeshBasicMaterial({ map: wall }));
  back.position.set(0, 63.9, -51);
  root.add(back);
  const floor = paint(1700, 1320, (ctx) => {
    ctx.fillStyle = "#101010";
    ctx.fillRect(0, 0, 1700, 1320);
    pool(ctx, 850, 210, 740, 240, "#707070");
    pool(ctx, 850, 220, 375, 189, "#050505");
    for (const sign of [-1, 1]) {
      pool(ctx, 850 + sign * 331, 226, 50, 195, "#101010dc");
      pool(ctx, 850 + sign * 470, 211, 12, 370, "#ffffff49");
    }
    grain(ctx, 6);
  });
  const ground = new Mesh(new PlaneGeometry(340, 264), new MeshBasicMaterial({ map: floor }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, -73.25, 81);
  root.add(ground);
  return { back, ground };
}

// Sharp foreground geometry and a separate, optically softened room. Both passes
// share one moving camera. Layers avoid blurring the edges of small components.
export function focusLens() {
  const target = new WebGLRenderTarget(1, 1, { minFilter: LinearMipmapLinearFilter, generateMipmaps: true });
  target.texture.colorSpace = SRGBColorSpace;
  const flat = new OrthographicCamera(-1, 1, 1, -1, 0, 2);
  flat.position.z = 1;
  const dimensions = new Vector2();
  const uniforms = { room: { value: target.texture }, blur: { value: 0 } };
  const matte = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      uniforms,
      depthTest: false,
      depthWrite: false,
      vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",
      fragmentShader:
        "varying vec2 v;uniform sampler2D room;uniform float blur;" +
        "void main(){float l=blur*2.9;vec3 c=textureLod(room,v,l).rgb;" +
        "for(int i=1;i<=8;i++){float a=float(i)*2.399963;vec2 p=vec2(cos(a),sin(a))*sqrt(float(i))*.007*blur;c+=textureLod(room,v+p,l).rgb;}c/=9.;" +
        "float b=dot(v-.5,v-.5);c*=mix(1.,.38,blur)*(1.-b*.95*blur);" +
        "c+=vec3(.006)*blur*(1.-b*1.85);gl_FragColor=vec4(c,1.);\n" +
        "#include <colorspace_fragment>\n}",
    }),
  );
  let focus = 0;
  return {
    set(value: number) {
      focus = MathUtils.clamp(value, 0, 1);
    },
    render(renderer: WebGLRenderer, scene: Scene, camera: PerspectiveCamera) {
      if (focus < 0.001) {
        camera.layers.enableAll();
        renderer.render(scene, camera);
        return;
      }
      renderer.getDrawingBufferSize(dimensions);
      target.setSize(Math.ceil(dimensions.x * 0.65), Math.ceil(dimensions.y * 0.65));
      uniforms.blur.value = focus;
      camera.layers.set(0);
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      renderer.render(matte, flat);
      renderer.autoClear = false;
      camera.layers.set(1);
      renderer.render(scene, camera);
      renderer.autoClear = true;
      camera.layers.enableAll();
    },
    dispose() {
      target.dispose();
      matte.material.dispose();
      matte.geometry.dispose();
    },
  };
}

export function fabric() {
  return paint(512, 512, (c) => {
    c.fillStyle = "#2a2a2a";
    c.fillRect(0, 0, 512, 512);
    for (let x = 0; x < 512; x += 4)
      for (let y = 0; y < 512; y += 4) {
        c.fillStyle = "#484848";
        c.fillRect(x + (y % 8) / 2, y, 1, 2);
      }
    grain(c, 26);
  });
}
