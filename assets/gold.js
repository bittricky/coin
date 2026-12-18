// AI Generated
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

if (!customElements.get("holy-coin")) {
  customElements.define(
    "holy-coin",
    class extends HTMLElement {
      connectedCallback() {
        const el_ = this;
        const speedSetting = Number(this.dataset.speed) / 10;
        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        el_.prepend(renderer.domElement);

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x190703);
        const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
        const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

        // Environment: gold is only as bright as what it reflects
        const env = new THREE.Scene();
        env.background = new THREE.Color(0x5e2c10);
        [
          [0, 6, 4, 8, 0xfff2da],
          [-7, 1, 3, 4, 0xffc47a],
          [7, -1, 3, 4, 0xffffff],
          [0, -6, 2, 3, 0xff6a3d],
          [0, 0, 9, 3, 0xffe6b8],
        ].forEach(([x, y, z, s, c]) => {
          const m = new THREE.Mesh(
            new THREE.PlaneGeometry(s, s),
            new THREE.MeshBasicMaterial({
              color: new THREE.Color(c).multiplyScalar(2),
            }),
          );
          m.position.set(x, y, z);
          m.lookAt(0, 0, 0);
          env.add(m);
        });
        scene.environment = new THREE.PMREMGenerator(renderer).fromScene(
          env,
          0.04,
        ).texture;

        // Coin face, drawn in code: white = raised, dark = recessed
        function faceCanvas() {
          const c = document.createElement("canvas");
          c.width = c.height = 1024;
          const g = c.getContext("2d");
          g.fillStyle = "#999";
          g.fillRect(0, 0, 1024, 1024);
          g.translate(512, 512);
          g.strokeStyle = g.fillStyle = "#fff";
          const ring = (r, w) => {
            g.lineWidth = w;
            g.beginPath();
            g.arc(0, 0, r, 0, Math.PI * 2);
            g.stroke();
          };
          ring(488, 30);
          ring(355, 10);
          for (let i = 0; i < 72; i++) {
            const a = (i / 72) * Math.PI * 2;
            g.beginPath();
            g.arc(Math.cos(a) * 452, Math.sin(a) * 452, 9, 0, 7);
            g.fill();
          }
          return c;
        }

        function faceMaterial() {
          const tex = new THREE.CanvasTexture(faceCanvas());
          tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
          return new THREE.MeshStandardMaterial({
            color: 0xffbc48,
            metalness: 1,
            roughness: 0.26,
            bumpMap: tex,
            bumpScale: 6,
            emissive: 0xffb829,
            emissiveMap: tex,
            emissiveIntensity: 0.18,
          });
        }

        const gold = new THREE.MeshStandardMaterial({
          color: 0xffbc48,
          metalness: 1,
          roughness: 0.2,
        });
        const coin = new THREE.Group();
        const body = new THREE.Mesh(
          new THREE.CylinderGeometry(2, 2, 0.26, 128, 1, true),
          gold,
        );
        body.rotation.x = Math.PI / 2;
        coin.add(body);

        const front = new THREE.Mesh(
          new THREE.CircleGeometry(2, 128),
          faceMaterial(),
        );
        front.position.z = 0.13;
        coin.add(front);
        const back = new THREE.Mesh(
          new THREE.CircleGeometry(2, 128),
          faceMaterial(),
        );
        back.position.z = -0.13;
        back.rotation.y = Math.PI;
        coin.add(back);

        for (const z of [0.13, -0.13]) {
          const lip = new THREE.Mesh(
            new THREE.TorusGeometry(1.98, 0.055, 16, 160),
            gold,
          );
          lip.position.z = z;
          coin.add(lip);
        }
        const reed = new THREE.BoxGeometry(0.035, 0.07, 0.24);
        for (let i = 0; i < 150; i++) {
          const a = (i / 150) * Math.PI * 2,
            r = new THREE.Mesh(reed, gold);
          r.position.set(Math.cos(a) * 2.01, Math.sin(a) * 2.01, 0);
          r.rotation.z = a - Math.PI / 2;
          coin.add(r);
        }
        scene.add(coin);

        // God rays and soft glow behind the coin
        const rayUniforms = { time: { value: 0 }, boost: { value: 0 } };
        const rays = new THREE.Mesh(
          new THREE.PlaneGeometry(18, 18),
          new THREE.ShaderMaterial({
            uniforms: rayUniforms,
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            vertexShader: `varying vec2 v; void main(){ v=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
            fragmentShader: `varying vec2 v; uniform float time, boost;
        void main(){
          float d=length(v), a=atan(v.y,v.x);
          float r=pow(.5+.5*sin(a*14.+time*.25),5.) + .6*pow(.5+.5*sin(a*23.-time*.4),8.);
          float glow=exp(-d*d*14.)*.8;
          float fade=smoothstep(1.,.1,d);
          vec3 col=vec3(1.,.56,.24);
          gl_FragColor=vec4(col, (r*fade*.38 + glow) * (1.+boost));
        }`,
          }),
        );
        rays.position.z = -2;
        scene.add(rays);

        // Rising sparks
        const N = 450,
          pos = new Float32Array(N * 3),
          speed = new Float32Array(N);
        for (let i = 0; i < N; i++) {
          pos.set(
            [
              (Math.random() - 0.5) * 11,
              (Math.random() - 0.5) * 12,
              (Math.random() - 0.5) * 5,
            ],
            i * 3,
          );
          speed[i] = 0.2 + Math.random() * 0.7;
        }
        const dot = document.createElement("canvas");
        dot.width = dot.height = 64;
        const dg = dot.getContext("2d"),
          grad = dg.createRadialGradient(32, 32, 0, 32, 32, 32);
        grad.addColorStop(0, "#fff");
        grad.addColorStop(0.3, "rgba(255,170,110,.85)");
        grad.addColorStop(1, "rgba(255,180,60,0)");
        dg.fillStyle = grad;
        dg.fillRect(0, 0, 64, 64);
        const pg = new THREE.BufferGeometry();
        pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
        scene.add(
          new THREE.Points(
            pg,
            new THREE.PointsMaterial({
              map: new THREE.CanvasTexture(dot),
              size: 0.13,
              transparent: true,
              depthWrite: false,
              blending: THREE.AdditiveBlending,
            }),
          ),
        );

        const composer = new EffectComposer(renderer);
        composer.addPass(new RenderPass(scene, camera));
        const bloom = new UnrealBloomPass(new THREE.Vector2(), 0.6, 0.55, 0.85);
        composer.addPass(bloom);
        composer.addPass(new OutputPass());

        function resize() {
          const w = el_.clientWidth,
            h = el_.clientHeight;
          if (!w || !h) return;
          renderer.setSize(w, h);
          composer.setSize(w, h);
          camera.aspect = w / h;
          camera.position.set(0, 0.45, Math.max(10, 7.4 / camera.aspect));
          camera.lookAt(0, 0.45, 0);
          camera.updateProjectionMatrix();
        }
        const observer = new ResizeObserver(resize);
        observer.observe(el_);
        resize();

        // Drag to spin, tap to flash
        let spin = 0,
          angle = -0.35,
          flash = 0,
          lastX = null,
          moved = 0;
        const el = renderer.domElement;
        el.addEventListener("pointerdown", (e) => {
          lastX = e.clientX;
          moved = 0;
          el.setPointerCapture(e.pointerId);
        });
        el.addEventListener("pointermove", (e) => {
          if (lastX === null) return;
          const dx = e.clientX - lastX;
          lastX = e.clientX;
          moved += Math.abs(dx);
          angle += dx * 0.01;
          spin = dx * 0.6;
        });
        el.addEventListener("pointerup", () => {
          if (moved < 6) flash = 1;
          lastX = null;
        });
        el.addEventListener("pointercancel", () => (lastX = null));

        const clock = new THREE.Clock();
        renderer.setAnimationLoop(() => {
          const dt = Math.min(clock.getDelta(), 0.05),
            t = clock.elapsedTime,
            m = calm ? 0.15 : 1;
          if (lastX === null) {
            angle += (spin + speedSetting * m) * dt;
            spin *= Math.pow(0.15, dt);
          }
          flash *= Math.pow(0.12, dt);
          coin.rotation.y = angle;
          coin.position.y = Math.sin(t * 1.3) * 0.12 * m;
          rayUniforms.time.value = t * m;
          rayUniforms.boost.value = flash * 1.5;
          bloom.strength =
            0.6 + Math.sin(t * 2) * 0.08 * m + flash * (calm ? 0.2 : 1);
          for (let i = 0; i < N; i++) {
            pos[i * 3 + 1] += speed[i] * dt * m;
            if (pos[i * 3 + 1] > 6) pos[i * 3 + 1] = -6;
          }
          pg.attributes.position.needsUpdate = true;
          composer.render();
        });

        this.cleanup = () => {
          renderer.setAnimationLoop(null);
          observer.disconnect();
          renderer.dispose();
          renderer.domElement.remove();
        };
      }
      disconnectedCallback() {
        this.cleanup?.();
      }
    },
  );
}
