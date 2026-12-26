import type { ReactNode } from "react";
import type { House, Light } from "@/lib/properties";

type Palette = { sky: [string, string]; orb: string; far: string; near: string; sea: [string, string]; foam: string; ground: string; shade: string; tree: string; glow: string };

const LIGHT: Record<Light, Palette> = {
  dawn: { sky: ["#8fc7cf", "#fbd9c0"], orb: "#fff3dc", far: "#9dbdc4", near: "#5f8f9b", sea: ["#79b3bb", "#2f7480"], foam: "#e9f6f3", ground: "#55784f", shade: "#3c5c40", tree: "#24493f", glow: "#ffe3a0" },
  noon: { sky: ["#58b4d1", "#d3eef0"], orb: "#fffbe6", far: "#8fbccb", near: "#4b8791", sea: ["#3c9fb0", "#136176"], foam: "#f2fbfa", ground: "#7ba052", shade: "#587f41", tree: "#23573f", glow: "#d9f1f2" },
  dusk: { sky: ["#315f7f", "#ff9b71"], orb: "#ffe0a3", far: "#a9707a", near: "#5b5470", sea: ["#c97a6d", "#28566b"], foam: "#ffd9bf", ground: "#4d5f45", shade: "#354733", tree: "#1d3a3a", glow: "#ffd277" },
  night: { sky: ["#0d2740", "#3d7183"], orb: "#f3f1dd", far: "#2f5f73", near: "#1d4558", sea: ["#2b6375", "#0c2d42"], foam: "#a9d2d3", ground: "#2a4a41", shade: "#1c362f", tree: "#0d2a2c", glow: "#ffd879" },
};

const Fir = ({ x, y, s, c }: { x: number; y: number; s: number; c: string }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} fill={c} d="M-3 0V-14H-24Q-12-26-9-38H-18Q-8-50-6-62H-13Q-4-76 0-96Q4-76 13-62H6Q8-50 18-38H9Q12-26 24-14H3V0Z" />
);

const Window = ({ x, y, w, h, c }: { x: number; y: number; w: number; h: number; c: string }) => (
  <g><rect x={x} y={y} width={w} height={h} fill={c} /><path d={`M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}`} stroke="#12343b" strokeOpacity=".45" strokeWidth="2" /></g>
);

/** Each house is drawn with its base line at y=0, lit from the left. */
const houses: Record<House, (g: string) => ReactNode> = {
  aframe: (g) => <>
    <path d="M0-190 125 0H60Z" fill="#6d3526" /><path d="M0-190 60 0H-110Z" fill="#b4573a" /><path d="M-8-160 42 0H-88Z" fill={g} />
    <path d="M-23-112H7M-46-60H23M-22-116V0" stroke="#7a3b29" strokeWidth="6" /><path d="M-130 0H140V10H-130Z" fill="#8a5a3d" />
  </>,
  keeper: (g) => <>
    <path d="M110 0 118-205H162L170 0Z" fill="#f7f4ea" /><path d="M142 0V-205H162L170 0Z" fill="#c9d3d0" /><path d="M108-205H172V-215H108Z" fill="#12343b" />
    <rect x="122" y="-245" width="36" height="30" fill={g} /><path d="M116-245 140-272 164-245Z" fill="#d9482b" /><path d="M122-232-1200-420V-90Z" fill={g} opacity=".2" />
    <path d="M-120-85H90V0H-120Z" fill="#f7f4ea" /><path d="M30-85H90V0H30Z" fill="#d5dcd8" /><path d="M-138-82-90-145H60L108-82Z" fill="#d9482b" /><path d="M30-82 60-145 108-82Z" fill="#a93320" />
    <Window x={-98} y={-62} w={34} h={36} c={g} /><Window x={-8} y={-62} w={34} h={36} c={g} /><path d="M-50-58H-22V0H-50Z" fill="#12343b" />
  </>,
  boathouse: (g) => <>
    <path d="M-120 0V60M-60 0V66M0 0V66M60 0V66M120 0V60" stroke="#4b3a31" strokeWidth="10" /><path d="M-165-6H165V8H-165Z" fill="#8a6a50" />
    <path d="M-110-90H110V-6H-110Z" fill="#2f7f86" /><path d="M50-90H110V-6H50Z" fill="#1f5f68" /><path d="M-128-88-92-150H92L128-88Z" fill="#e8e2d2" /><path d="M50-88 92-150 128-88Z" fill="#bdb9ab" />
    <path d="M-88-70H20V-6H-88Z" fill={g} /><path d="M-52-70V-6M-16-70V-6" stroke="#f3efe2" strokeWidth="5" /><path d="M128 8V52M146 8V52M128 22H146M128 37H146" stroke="#e8e2d2" strokeWidth="4" />
  </>,
  modern: (g) => <>
    <path d="M-120-70H170V0H-120Z" fill="#cfd3cc" /><path d="M90-70H170V0H90Z" fill="#a4ada9" /><path d="M-100-62H70V0H-100Z" fill={g} /><path d="M-58-62V0M-15-62V0M28-62V0" stroke="#12343b" strokeWidth="4" />
    <path d="M-185-155H100V-74H-185Z" fill="#8b4f35" /><path d="M50-155H100V-74H50Z" fill="#683825" /><path d="M-170-143H30V-86H-170Z" fill={g} /><path d="M-120-143V-86M-70-143V-86M-20-143V-86" stroke="#12343b" strokeWidth="4" /><path d="M-195-164H110V-153H-195Z" fill="#12343b" />
  </>,
  shingle: (g) => <>
    <path d="M70-178H96V-110H70Z" fill="#9a5a46" /><path d="M-115-85H120V0H-115Z" fill="#a98d72" /><path d="M65-85H120V0H65Z" fill="#7f6853" />
    <path d="M-135-80-82-160H82L140-80Z" fill="#4c6470" /><path d="M65-80 82-160 140-80Z" fill="#364a55" /><path d="M-62-80V-118L-26-150 10-118V-80Z" fill="#c2a588" /><path d="M-74-112-26-158 22-112" fill="none" stroke="#364a55" strokeWidth="9" />
    <Window x={-44} y={-116} w={36} h={30} c={g} /><Window x={-96} y={-62} w={44} h={38} c={g} /><path d="M-30-64H4V0H-30Z" fill="#f2542d" /><Window x={22} y={-62} w={34} h={38} c={g} />
  </>,
  trailer: (g) => <>
    <path d="M-150-20Q-155-112-70-114H75Q155-112 150-20Z" fill="#dfe8e8" /><path d="M-150-20Q-152-52-143-64H146Q152-46 150-20Z" fill="#9db3b7" /><path d="M-140-70H143" stroke="#f7fbfa" strokeWidth="5" />
    <path d="M-112-96H-52V-58H-112ZM42-96H106V-58H42Z" fill={g} stroke="#567" strokeWidth="4" /><path d="M-28-98H20V-20H-28Z" fill="#c3d2d3" stroke="#567" strokeWidth="3" /><rect x="-18" y="-88" width="28" height="26" fill={g} />
    <path d="M30-104H122L142-84H22Z" fill="#f2542d" /><path d="M150-22H205" stroke="#456" strokeWidth="6" /><circle cx="-55" cy="-14" r="17" fill="#203a40" /><circle cx="-55" cy="-14" r="7" fill="#c3d2d3" /><circle cx="62" cy="-14" r="17" fill="#203a40" /><circle cx="62" cy="-14" r="7" fill="#c3d2d3" />
  </>,
  farmhouse: (g) => <>
    <path d="M-60-150H80V0H-60Z" fill="#b93a2b" /><path d="M30-150H80V0H30Z" fill="#8c2a20" /><path d="M-78-146 10-222 98-146Z" fill="#3b4d52" /><path d="M30-146 10-222 98-146Z" fill="#2a393e" />
    <path d="M-170-66H170V-58H-170Z" fill="#f3efe2" /><path d="M-185-62-150-92H150L185-62Z" fill="#4e646a" /><path d="M-160-58V0M-95-58V0M95-58V0M160-58V0" stroke="#f3efe2" strokeWidth="7" />
    <Window x={-42} y={-134} w={30} h={34} c={g} /><Window x={-4} y={-134} w={30} h={34} c={g} /><Window x={-46} y={-48} w={34} h={34} c={g} /><path d="M-2-52H26V0H-2Z" fill="#f3efe2" /><path d="M-190-3H190V8H-190Z" fill="#8a6a50" />
  </>,
  tower: (g) => <>
    <path d="M-70-185H70V0H-70Z" fill="#e8b04a" /><path d="M22-185H70V0H22Z" fill="#bd8430" /><path d="M-86-182-52-224H52L86-182Z" fill="#33505a" /><path d="M-30-272H32V-222H-30Z" fill={g} stroke="#f7f4ea" strokeWidth="5" /><path d="M-10-272V-222M12-272V-222" stroke="#f7f4ea" strokeWidth="4" /><path d="M-44-270 1-306 46-270Z" fill="#33505a" />
    {[-166, -108].map((y) => <g key={y}><Window x={-54} y={y} w={28} h={38} c={g} /><Window x={-14} y={y} w={28} h={38} c={g} /></g>)}
    <Window x={-54} y={-50} w={28} h={34} c={g} /><path d="M-14-54H14V0H-14Z" fill="#7a2f22" /><path d="M-76-122H76M-76-62H76" stroke="#f7f4ea" strokeWidth="6" />
  </>,
};

/** An illustrated coastal scene. Decorative by default; pass a title to describe it. */
export function Art({ house, light, id, title, wide = false }: { house: House; light: Light; id: string; title?: string; wide?: boolean }) {
  const c = LIGHT[light];
  const water = house === "boathouse";
  const [w, h] = wide ? [1440, 620] : [800, 540];
  const ox = wide ? 560 : 0;
  const oy = wide ? 60 : 0;
  return (
    <svg className="art" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio={wide ? "xMaxYMid slice" : "xMidYMid slice"} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <defs>
        <linearGradient id={`${id}-sky`} x2="0" y2="1"><stop stopColor={c.sky[0]} /><stop offset="1" stopColor={c.sky[1]} /></linearGradient>
        <linearGradient id={`${id}-sea`} x2="0" y2="1"><stop stopColor={c.sea[0]} /><stop offset="1" stopColor={c.sea[1]} /></linearGradient>
      </defs>
      <rect width={w} height={h} fill={`url(#${id}-sky)`} />
      {light === "night" && [[90, 60], [190, 120], [310, 44], [440, 96], [560, 52], [700, 110], [250, 180], [620, 170]].map(([x, y]) => <circle key={x} cx={x + ox} cy={y} r="2.5" fill="#f3f1dd" />)}
      <circle cx={ox + 210} cy={light === "dusk" ? oy + 235 : oy + 105} r={light === "dusk" ? 58 : 40} fill={c.orb} />
      <g transform={`translate(${ox} ${oy})`}>
        <path d="M-600 290V250Q-420 205-260 236T0 240Q80 200 170 236T330 290Z" fill={c.far} opacity=".75" />
        <path d="M900 290V170Q820 150 740 178T600 236Q540 262 470 290Z" fill={c.far} />
        <rect x="-600" y="285" width="1500" height="340" fill={`url(#${id}-sea)`} />
        <path d="M70 300Q82 215 120 190 150 172 172 214 196 250 204 300Z" fill={c.near} /><path d="M140 300Q156 250 147 188 164 198 172 214 196 250 204 300Z" fill="#12343b" opacity=".25" />
        <path d="M222 300Q230 254 246 246 262 256 268 300Z" fill={c.near} />
        <path d="M52 302H226M212 304H288M-420 330H-250M-180 352H60M-520 392H-300M330 326H470M-60 412H150M260 366H400M-380 450H-130" stroke={c.foam} strokeWidth="4" strokeLinecap="round" opacity=".7" />
        {water ? <>
          <path d="M900 400Q800 372 730 402T600 440L640 620H900Z" fill={c.ground} />
          <Fir x={735} y={414} s={1.5} c={c.tree} /><Fir x={785} y={404} s={2} c={c.tree} />
          <ellipse cx="450" cy="462" rx="200" ry="12" fill="#12343b" opacity=".28" />
          <g transform="translate(450 398)">{houses.boathouse(c.glow)}</g>
        </> : <>
          <path d="M900 350Q760 338 640 366T430 400Q300 416 180 480T-80 620H900Z" fill={c.ground} />
          <path d="M900 440Q720 420 560 462T240 560L160 620H900Z" fill={c.shade} />
          <Fir x={700} y={382} s={1.9} c={c.tree} /><Fir x={748} y={392} s={2.4} c={c.tree} />
          <ellipse cx="520" cy="424" rx="185" ry="12" fill="#12343b" opacity=".28" />
          <g transform="translate(500 424)">{houses[house](c.glow)}</g>
          <Fir x={735} y={500} s={1.6} c={c.tree} /><Fir x={786} y={516} s={2} c={c.tree} />
          <path d="M250 508q-8-26-18-34M256 508q0-30 4-42M262 508q8-24 20-30M330 480q-6-20-14-26M336 480q2-24 8-32" stroke={c.foam} strokeWidth="3" fill="none" opacity=".55" />
        </>}
      </g>
    </svg>
  );
}
