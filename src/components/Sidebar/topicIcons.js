import {
  BookOpen, Sprout, BriefcaseBusiness, Trophy, Users, Smile, Leaf, Newspaper, Ruler, Compass,
  Plane, Palette, Utensils, House, HeartPulse, UserRound, MessagesSquare,
  GraduationCap, Lightbulb, ShoppingBag, ShieldCheck, PawPrint, CloudSun,
  MapPin, Globe, Landmark, Bus, Microscope, Shirt, Shapes, MoveRight, Clock, Code, CircleHelp,
} from 'lucide-react';

const icons = {
  'Подорожі': Plane,
  'Дозвілля': Smile,
  'Культура': Palette,
  'Їжа': Utensils,
  'Дім': House,
  'Щоденні справи': Clock,
  'Здоров’я': HeartPulse,
  'Людина': UserRound,
  'Стосунки': Users,
  'Особистість': Smile,
  'Спілкування': MessagesSquare,
  'Освіта': GraduationCap,
  'Медіа': Newspaper,
  'Економіка': Landmark,
  'Мислення': Lightbulb,
  'Робота': BriefcaseBusiness,
  'Покупки': ShoppingBag,
  'Суспільство': ShieldCheck,
  'Природа': Leaf,
  'Тварини': PawPrint,
  'Погода': CloudSun,
  'Місто': MapPin,
  'Географія': Globe,
  'Транспорт': Bus,
  'Технології': Microscope,
  'Спорт': Trophy,
  'Одяг': Shirt,
  'Властивості': Shapes,
  'Дії': MoveRight,
  'Час': Clock,
  'Граматика': BookOpen,
  'Числа': Ruler,
  'Орієнтування': Compass,
};
export const getTopicIcon = name => icons[name] || (
  /business|work/i.test(name) ? BriefcaseBusiness :
  /javascript|react|html|css|program/i.test(name) ? Code :
  /basic|begin/i.test(name) ? Sprout : CircleHelp
);
