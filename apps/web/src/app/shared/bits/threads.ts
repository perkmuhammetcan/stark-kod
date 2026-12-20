/**
 * Threads — React Bits port'u (WebGL arka plan).
 * Kaynak: https://reactbits.dev/backgrounds/threads (github.com/DavidHDev/react-bits)
 * Lisans: MIT © David Haz. Shader ve ogl kurulumu korunarak Angular'a uyarlandı.
 *
 * - Yalnızca tarayıcıda, afterNextRender içinde; ogl dinamik import edilir (ilk yük paketine girmez).
 * - allowHeavyEffects false ise (reduced-motion, dokunmatik, Save-Data) WebGL yerine statik gradyan.
 * - Görünür alanda değilken ve sekme gizliyken rAF durur. Tümüyle dekoratif: aria-hidden.
 */
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  effect,
  inject,
  input,
  signal,
  untracked,
  viewChild,
} from '@angular/core';

import { MotionPreferences } from '../../core/motion/motion-preferences';

const VERTEX = /* glsl */ `
attribute vec2 position;
attribute vec2 uv;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}`;

const FRAGMENT = /* glsl */ `
precision highp float;

uniform float iTime;
uniform vec3 iResolution;
uniform vec3 uColor;
uniform float uAmplitude;
uniform float uDistance;
uniform vec2 uMouse;

#define PI 3.1415926538

const int u_line_count = 40;
const float u_line_width = 7.0;
const float u_line_blur = 10.0;

float Perlin2D(vec2 P) {
  vec2 Pi = floor(P);
  vec4 Pf_Pfmin1 = P.xyxy - vec4(Pi, Pi + 1.0);
  vec4 Pt = vec4(Pi.xy, Pi.xy + 1.0);
  Pt = Pt - floor(Pt * (1.0 / 71.0)) * 71.0;
  Pt += vec2(26.0, 161.0).xyxy;
  Pt *= Pt;
  Pt = Pt.xzxz * Pt.yyww;
  vec4 hash_x = fract(Pt * (1.0 / 951.135664));
  vec4 hash_y = fract(Pt * (1.0 / 642.949883));
  vec4 grad_x = hash_x - 0.49999;
  vec4 grad_y = hash_y - 0.49999;
  vec4 grad_results = inversesqrt(grad_x * grad_x + grad_y * grad_y)
    * (grad_x * Pf_Pfmin1.xzxz + grad_y * Pf_Pfmin1.yyww);
  grad_results *= 1.4142135623730950;
  vec2 blend = Pf_Pfmin1.xy * Pf_Pfmin1.xy * Pf_Pfmin1.xy
    * (Pf_Pfmin1.xy * (Pf_Pfmin1.xy * 6.0 - 15.0) + 10.0);
  vec4 blend2 = vec4(blend, vec2(1.0 - blend));
  return dot(grad_results, blend2.zxzx * blend2.wwyy);
}

float pixel(float count, vec2 resolution) {
  return (1.0 / max(resolution.x, resolution.y)) * count;
}

float lineFn(vec2 st, float width, float perc, float offset, vec2 mouse, float time, float amplitude, float distance) {
  float split_offset = (perc * 0.4);
  float split_point = 0.1 + split_offset;

  float amplitude_normal = smoothstep(split_point, 0.7, st.x);
  float amplitude_strength = 0.5;
  float finalAmplitude = amplitude_normal * amplitude_strength * amplitude * (1.0 + (mouse.y - 0.5) * 0.2);

  float time_scaled = time / 10.0 + (mouse.x - 0.5) * 1.0;
  float blur = smoothstep(split_point, split_point + 0.05, st.x) * perc;

  float xnoise = mix(
    Perlin2D(vec2(time_scaled, st.x + perc) * 2.5),
    Perlin2D(vec2(time_scaled, st.x + time_scaled) * 3.5) / 1.5,
    st.x * 0.3
  );

  float y = 0.5 + (perc - 0.5) * distance + xnoise / 2.0 * finalAmplitude;

  float line_start = smoothstep(y + (width / 2.0) + (u_line_blur * pixel(1.0, iResolution.xy) * blur), y, st.y);
  float line_end = smoothstep(y, y - (width / 2.0) - (u_line_blur * pixel(1.0, iResolution.xy) * blur), st.y);

  return clamp((line_start - line_end) * (1.0 - smoothstep(0.0, 1.0, pow(perc, 0.3))), 0.0, 1.0);
}

void main() {
  vec2 uv = gl_FragCoord.xy / iResolution.xy;
  float line_strength = 1.0;
  for (int i = 0; i < u_line_count; i++) {
    float p = float(i) / float(u_line_count);
    line_strength *= (1.0 - lineFn(
      uv,
      u_line_width * pixel(1.0, iResolution.xy) * (1.0 - p),
      p,
      (PI * 1.0) * p,
      uMouse,
      iTime,
      uAmplitude,
      uDistance
    ));
  }
  float colorVal = 1.0 - line_strength;
  gl_FragColor = vec4(uColor * colorVal, colorVal);
}`;

/** Herhangi bir CSS renk değerini (var(), hex, oklch) 0–1 aralığında RGB'ye çevirir. */
function resolveColor(host: HTMLElement, value: string): [number, number, number] {
  const probe = document.createElement('span');
  probe.style.color = value;
  probe.style.display = 'none';
  host.appendChild(probe);
  const computed = getComputedStyle(probe).color;
  probe.remove();
  const ctx = document.createElement('canvas').getContext('2d');
  if (!ctx) return [1, 1, 1];
  ctx.fillStyle = computed;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return [r / 255, g / 255, b / 255];
}

@Component({
  selector: 'sk-threads',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'pointer-events-none absolute inset-0 block overflow-hidden',
    'aria-hidden': 'true',
  },
  template: `
    @if (webgl()) {
      <div
        #canvasHost
        class="absolute inset-0 opacity-0 transition-opacity duration-1000"
        [class.opacity-100]="ready()"
      ></div>
    } @else {
      <!-- Statik yedek: aynı renkte yumuşak bir ışık bandı -->
      <div
        class="absolute inset-x-0 top-1/2 h-2/3 -translate-y-1/2 opacity-40"
        [style.background]="'radial-gradient(60% 50% at 60% 50%, ' + color() + ', transparent 70%)'"
      ></div>
    }
  `,
})
export class Threads {
  /** CSS renk değeri; token kullanın, ör. 'var(--color-brand-300)'. */
  readonly color = input('var(--color-brand-300)');
  readonly amplitude = input(1);
  readonly distance = input(0);
  readonly enableMouseInteraction = input(true);

  private readonly prefs = inject(MotionPreferences);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly canvasHost = viewChild<ElementRef<HTMLDivElement>>('canvasHost');
  protected readonly webgl = signal(false);
  protected readonly ready = signal(false);
  private teardown: (() => void) | null = null;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => this.webgl.set(this.prefs.allowHeavyEffects()));

    // Tercih değişirse (ör. kullanıcı reduced-motion açar) WebGL'i kur / kaldır.
    effect(() => {
      const target = this.canvasHost()?.nativeElement;
      const allowed = this.prefs.allowHeavyEffects();
      untracked(() => {
        if (!allowed) {
          this.teardown?.();
          this.teardown = null;
          this.webgl.set(false);
          return;
        }
        if (target && !this.teardown) void this.start(target);
      });
    });

    destroyRef.onDestroy(() => this.teardown?.());
  }

  private async start(container: HTMLDivElement): Promise<void> {
    const { Renderer, Program, Mesh, Triangle, Color } = await import('ogl');
    if (!container.isConnected) return;

    const renderer = new Renderer({ alpha: true, dpr: Math.min(window.devicePixelRatio, 1.5) });
    const gl = renderer.gl;
    gl.clearColor(0, 0, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.canvas.style.width = '100%';
    gl.canvas.style.height = '100%';
    container.appendChild(gl.canvas);

    const program = new Program(gl, {
      vertex: VERTEX,
      fragment: FRAGMENT,
      uniforms: {
        iTime: { value: 0 },
        iResolution: {
          value: new Color(gl.canvas.width, gl.canvas.height, gl.canvas.width / gl.canvas.height),
        },
        uColor: { value: new Color(...resolveColor(this.host, this.color())) },
        uAmplitude: { value: this.amplitude() },
        uDistance: { value: this.distance() },
        uMouse: { value: new Float32Array([0.5, 0.5]) },
      },
    });
    const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

    const resize = () => {
      renderer.setSize(container.clientWidth, container.clientHeight);
      const res = program.uniforms['iResolution'].value as InstanceType<typeof Color>;
      res.r = gl.canvas.width;
      res.g = gl.canvas.height;
      res.b = gl.canvas.width / gl.canvas.height;
    };
    const ro = new ResizeObserver(resize);
    ro.observe(container);
    resize();

    const mouse = program.uniforms['uMouse'].value as Float32Array;
    const target = [0.5, 0.5];
    const onPointer = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      target[0] = (e.clientX - rect.left) / rect.width;
      target[1] = 1 - (e.clientY - rect.top) / rect.height;
    };
    if (this.enableMouseInteraction())
      window.addEventListener('pointermove', onPointer, { passive: true });

    let raf = 0;
    let visible = true;
    const loop = (t: number) => {
      raf = 0;
      mouse[0] += 0.05 * (target[0] - mouse[0]);
      mouse[1] += 0.05 * (target[1] - mouse[1]);
      program.uniforms['iTime'].value = t * 0.001;
      renderer.render({ scene: mesh });
      if (!this.ready()) this.ready.set(true);
      schedule();
    };
    const schedule = () => {
      if (!raf && visible && document.visibilityState === 'visible')
        raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        schedule();
      } else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    io.observe(container);
    const onVisibility = () => schedule();
    document.addEventListener('visibilitychange', onVisibility);
    schedule();

    this.teardown = () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('pointermove', onPointer);
      document.removeEventListener('visibilitychange', onVisibility);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      gl.canvas.remove();
      this.ready.set(false);
    };
  }
}
