import {
  Activity, ArrowDown, ArrowRight, ArrowUp, Award, BookOpen, Brain, Bug, Calendar, Camera, ChartLine, Check, ChevronDown, ChevronLeft, ChevronRight, CircleAlert,
  CircleCheck, CircleHelp, Circle, ClipboardList, CloudOff, CloudRain, Code, Coffee, Crosshair, Crown, Dice5, Download, Eye, EyeOff, FileText, Flag, Flame,
  Footprints, Gem, GraduationCap, GripVertical, Headphones, Hourglass, House, Image, Info, Keyboard, Landmark, Languages, LayoutDashboard, Lightbulb,
  ListChecks, Lock, LogOut, Map, Medal, Menu, MessageCircle, Mic, MicOff, Moon, NotebookPen, PartyPopper, Pause, PenLine, Pencil, Play, Plus, RefreshCw,
  RotateCcw, RotateCw, Route, Save, School, Send, Settings, Shield, Shuffle, Sigma, SkipForward, Snowflake, Sparkles, Square, SquareCheck, Star, Store, Sun, Swords,
  ChartPie, Percent, Triangle, Ruler, Equal, ChartColumn, Radical, Divide, Calculator, Variable, GitBranch, Repeat, List, Braces, Database, Box, Binary, Clock, Users, Utensils, Plane, ShoppingCart, Ear, BookText, SpellCheck, Quote, Feather, Text, Puzzle,
  Leaf, Pi, Dna, Atom, FlaskConical, Microscope, Magnet, Globe, Beaker, Sprout, HeartPulse, Thermometer, Orbit, Gauge, Waves, TestTube, Bone, Rocket, MessageSquareText, Volume1, Turtle,
  Target, Terminal, ThumbsDown, ThumbsUp, Timer, Trophy, Type, Upload, User, Volume2, WandSparkles, Wifi, WifiOff, Wrench, X, Zap, type LucideIcon,
} from 'lucide-react';

const ICONS: Record<string, LucideIcon> = {
  activity: Activity, 'arrow-down': ArrowDown, 'arrow-right': ArrowRight, 'arrow-up': ArrowUp, award: Award, 'book-open': BookOpen, brain: Brain, bug: Bug,
  calendar: Calendar, camera: Camera, 'chart-line': ChartLine, check: Check, 'chevron-down': ChevronDown, 'chevron-left': ChevronLeft, 'chevron-right': ChevronRight,
  'circle-alert': CircleAlert, 'circle-check': CircleCheck, 'circle-help': CircleHelp, circle: Circle, 'clipboard-list': ClipboardList, 'cloud-off': CloudOff,
  'cloud-rain': CloudRain, code: Code, coffee: Coffee, crosshair: Crosshair, crown: Crown, 'dice-5': Dice5, download: Download, eye: Eye, 'eye-off': EyeOff,
  'file-text': FileText, flag: Flag, flame: Flame, footprints: Footprints, gem: Gem, 'graduation-cap': GraduationCap, grip: GripVertical, headphones: Headphones,
  hourglass: Hourglass, house: House, image: Image, info: Info, keyboard: Keyboard, landmark: Landmark, languages: Languages, dashboard: LayoutDashboard,
  lightbulb: Lightbulb, 'list-checks': ListChecks, lock: Lock, 'log-out': LogOut, map: Map, medal: Medal, menu: Menu, 'message-circle': MessageCircle, mic: Mic,
  'mic-off': MicOff, moon: Moon, 'notebook-pen': NotebookPen, 'party-popper': PartyPopper, pause: Pause, 'pen-line': PenLine, pencil: Pencil, play: Play, plus: Plus,
  'refresh-cw': RefreshCw, 'rotate-ccw': RotateCcw, 'rotate-cw': RotateCw, route: Route, save: Save, school: School, send: Send, settings: Settings, shield: Shield,
  shuffle: Shuffle, sigma: Sigma, 'skip-forward': SkipForward, snowflake: Snowflake, sparkles: Sparkles, square: Square, 'square-check': SquareCheck, star: Star, store: Store, sun: Sun,
  swords: Swords, target: Target, terminal: Terminal, 'thumbs-down': ThumbsDown, 'thumbs-up': ThumbsUp, timer: Timer, trophy: Trophy, type: Type, upload: Upload,
  'chart-pie': ChartPie, 'percent': Percent, 'triangle': Triangle, 'ruler': Ruler, 'equal': Equal, 'chart-column': ChartColumn, 'radical': Radical, 'divide': Divide, 'calculator': Calculator, 'variable': Variable, 'git-branch': GitBranch, 'repeat': Repeat, 'list': List, 'braces': Braces, 'database': Database, 'box': Box, 'binary': Binary, 'clock': Clock, 'users': Users, 'utensils': Utensils, 'plane': Plane, 'shopping-cart': ShoppingCart, 'ear': Ear, 'book-text': BookText, 'spell-check': SpellCheck, 'quote': Quote, 'feather': Feather, 'text': Text, 'puzzle': Puzzle,
  leaf: Leaf, pi: Pi, dna: Dna, atom: Atom, 'flask-conical': FlaskConical, microscope: Microscope, magnet: Magnet, globe: Globe, beaker: Beaker, sprout: Sprout, 'heart-pulse': HeartPulse,
  thermometer: Thermometer, orbit: Orbit, gauge: Gauge, waves: Waves, 'test-tube': TestTube, bone: Bone, rocket: Rocket, 'message-square-text': MessageSquareText, 'volume-1': Volume1, turtle: Turtle,
  user: User, volume: Volume2, 'wand-sparkles': WandSparkles, wifi: Wifi, 'wifi-off': WifiOff, wrench: Wrench, x: X, zap: Zap,
};

export function Icon({ name, size = 18, style, className, fill }: { name: string; size?: number; style?: React.CSSProperties; className?: string; fill?: string }) {
  const C = ICONS[name] ?? Circle;
  return <C aria-hidden size={size} style={{ flex: 'none', ...style }} className={className} fill={fill ?? 'none'} />;
}
