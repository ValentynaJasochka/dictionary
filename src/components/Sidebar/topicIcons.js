import {
  BookOpen, Sprout, BriefcaseBusiness, Trophy, Users, Smile, Leaf,
  Plane, Palette, Utensils, House, HeartPulse, UserRound, MessagesSquare,
  GraduationCap, Lightbulb, ShoppingBag, ShieldCheck, PawPrint, CloudSun,
  MapPin, Globe, Landmark, Bus, Microscope, Shirt, Shapes, MoveRight, Clock, Code, CircleHelp,
} from 'lucide-react';

const icons = {
  'Подорожі': Plane, 'Дозвілля': Smile, 'Мистецтво та культура': Palette,
  'Їжа та напої': Utensils, 'Дім і побут': House, 'Розпорядок дня та рутина': Clock,
  'Здоров’я та догляд за собою': HeartPulse, 'Людина та зовнішність': UserRound,
  'Сім’я та стосунки': Users, 'Характер, емоції та поведінка': Smile,
  'Спілкування та інформація': MessagesSquare, 'Навчання та знання': GraduationCap,
  'Думки, рішення та плани': Lightbulb, 'Робота та професії': BriefcaseBusiness,
  'Фінанси та валюти': Landmark, 'Шопінг': ShoppingBag, 'Суспільство, закон і безпека': ShieldCheck,
  'Довкілля та екологія': Leaf, 'Тварини': PawPrint, 'Погода та пори року': CloudSun,
  'Місто та місцевість': MapPin, 'Світ та географія': Globe, 'Транспорт і пересування': Bus,
  'Наука й технології': Microscope, 'Спорт і змагання': Trophy,
  'Одяг та аксесуари': Shirt, 'Опис, властивості та оцінка': Shapes,
  'Дії та рух': MoveRight, 'Час, кількість і простір': Clock, 'Граматика': BookOpen,
};
export const getTopicIcon = name => icons[name] || (
  /business|work/i.test(name) ? BriefcaseBusiness :
  /javascript|react|html|css|program/i.test(name) ? Code :
  /basic|begin/i.test(name) ? Sprout : CircleHelp
);
