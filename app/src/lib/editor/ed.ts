// The editor's shared state and actions, as seen by the feature modules in this folder.
// App.svelte owns the state; it hands modules this accessor object so they can read and write it.
import { type Caption, type Word } from '../captions';
import { type Style } from '../render';
import { type Font, type SavedFont } from '../fonts';
import { type Fx } from '../cuts';
import { type Asset, type AudioItem } from '../project';
import { Player } from '../player';
import { Transitioner } from '../transitions';
import { Grader, type Color, type Lut } from '../grade';
import { type Platform } from '../safezones';
import { type Aspect } from '../export';
import { type Dir } from '../translate';
import { type Highlight } from '../highlights';
import { type AutoZoom } from '../autozoom';
import { type Template } from '../templates';
import { type Overlay, type Transform } from '../overlay';
import { type Thumb } from '../thumbs';
import { type Piece } from '../model';
import type TranscriptView from '../TranscriptView.svelte';
import { type Version } from '../projects';

/** An undo step: the editable parts of the project. */
export type Snap = { captions: Caption[]; audios: AudioItem[]; overlays: Overlay[] };

export interface Ed {
  readonly PIC_MAX: number;
  readonly addAudio: (assetId: string, at?: number) => void;
  readonly addOverlay: (a: Asset, at?: number, pip?: boolean) => void;
  readonly addText: () => void;
  aimBusy: boolean;
  readonly announce: (m: string) => void;
  assets: Asset[];
  audios: AudioItem[];
  autoSelect: boolean;
  autoZoom: AutoZoom | null;
  beatBusy: boolean;
  busy: boolean;
  readonly canvas: HTMLCanvasElement | undefined;
  canvasAspect: Aspect;
  canvasRes: import('../export').Res;
  capInZone: boolean;
  captions: Caption[];
  readonly cleanBlobs: Map<string, Blob>;
  readonly cleanUrls: Record<string, string>; // assetId → noise-reduced sound (object URL)
  cleanPct: number | null;
  readonly clearCapSelection: () => never[];
  clipVolume: number;
  readonly commit: () => void;
  readonly cutHere: () => void;
  readonly cutAll: () => unknown;
  readonly cutRanges: (r: [number, number][]) => boolean; // source time: delete words (ripple)
  readonly cutOutRange: (a: number, b: number) => void; // output time, every unlocked track
  readonly deleteSelected: () => boolean;
  denoise: number;
  readonly displayCaps: Caption[]; // output time, without cut words (translated when that's on)
  readonly doneEditing: () => boolean;
  readonly dropAsset: (a: Asset, zone: 'v' | 'a', track: number, out: number, exact?: boolean) => void;
  readonly duration: number; // where the timeline ends
  readonly durations: Map<string, number>;
  readonly endPick: () => void;
  error: string;
  fileStatus: string;
  readonly files: Map<string, File>;
  fontError: string;
  fonts: Font[];
  readonly frameH: number;
  readonly frameW: number;
  future: Snap[];
  readonly grader: Grader;
  readonly hasMedia: boolean;
  highlights: Highlight[] | null;
  readonly histDialog: HTMLDialogElement | undefined;
  hlBusy: string;
  readonly hlOpts: { min: number; max: number; count: number; };
  readonly hlReframe: boolean;
  readonly importMedia: (list: FileList | File[] | undefined | null) => Promise<Asset[]>;
  readonly kindOf: (id: string) => "video" | "audio" | "image" | undefined;
  language: "english" | "spanish" | null;
  liveMsg: string;
  readonly lutMap: Map<string, Lut>;
  luts: Lut[];
  marks: [number | null, number | null]; // I/O, output time
  myTemplates: Template[];
  name: string;
  readonly names: Map<string, string>;
  notice: string;
  outClock: number;
  readonly outNow: () => number;
  readonly outTime: number;
  overlays: Overlay[];
  readonly pieces: Piece[]; // what plays each moment of each file (captions → timeline)
  tracks: import('../tracks').Tracks;
  tool: import('../tools').Tool;
  readonly rippleDeleteSel: () => boolean;
  readonly shownOverlays: Overlay[]; // items not on a hidden track
  readonly liveAudios: AudioItem[]; // audio items not on a muted track
  past: Snap[];
  paused: boolean;
  pct: number;
  readonly peaks: Record<string, Float32Array<ArrayBufferLike>>;
  pickKey: string | null;
  readonly pics: Map<string, { src: ImageBitmap; w: number; h: number; }>;
  readonly player: Player;
  readonly previewUrl: (id: string) => string;
  readonly projectId: string;
  readonly proxyPct: Record<string, number>;
  readonly proxyUrls: Record<string, string>;
  readonly redo: () => void;
  reframing: boolean;
  readonly register: (a: Asset, f: File) => void;
  readonly removeAudioItem: () => boolean;
  readonly removeOverlay: () => boolean;
  revPct: number | null;
  readonly safe: "" | Platform;
  readonly saveToFile: (again?: boolean) => Promise<void>;
  savedFonts: SavedFont[];
  saving: boolean;
  readonly seekOut: (o: number) => void;
  readonly selColor: Color;
  readonly selOverlay: Overlay | null;
  selectedAudio: string;
  readonly selectedCap: Caption | null;
  readonly selectedCapId: string | null;
  selectedCapIds: string[];
  readonly deselect: () => void;
  selectedOverlay: string;
  readonly selectedSet: Set<string>;
  readonly setAudio: (id: string, patch: Partial<AudioItem>) => AudioItem[];
  readonly setCaps: (c: Caption[]) => Caption[];
  readonly setFx: (p: Partial<Fx>, live?: boolean) => boolean;
  readonly setOverlay: (id: string, patch: Partial<Overlay>, snapshot?: boolean) => void;
  readonly setTf: (id: string, tf: Partial<Transform>, snapshot?: boolean) => void;
  sheet: "style" | "text" | "assets" | null;
  shortsMade: Record<number, string>;
  showKeys: boolean;
  showTr: boolean;
  silBusy: boolean;
  snapOn: boolean;
  speakers: string[];
  spkBusy: boolean;
  readonly spkCount: number;
  spkMsg: string;
  spkPct: number;
  readonly spkSplit: boolean;
  spkStatus: string;
  readonly splitItems: (ids: string[], t: number, snapshot?: boolean) => number;
  stabPct: number | null;
  status: string;
  style: Style;
  tab: "captions" | "transcript";
  readonly targetClip: Overlay | null; // the video item to transcribe alone (null: all of them)
  readonly tc: (s: number) => string;
  readonly thumbs: Record<string, Thumb[]>;
  time: number; // output time of the playhead
  readonly toggle: () => boolean;
  trBusy: boolean;
  readonly trDir: Dir;
  readonly trans: Transitioner;
  readonly transcriptView: TranscriptView | undefined;
  readonly undo: () => void;
  readonly urls: Record<string, string>;
  versions: Version[];
  vfxBusy: boolean;
  wordCache: Record<string, Word[]>;
  readonly zooms: import("../autozoom").ZoomMoment[]; // output time
}
