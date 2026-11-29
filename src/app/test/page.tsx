import type { Metadata } from "next";
import PracticeLanding from "./practice-landing";

export const metadata: Metadata = {
  title: "Снизить важность — бесплатная аудиопрактика | Код Смотрителя",
  description: "Вы уже умеете зарабатывать. Но почему работа забирает всё больше сил? Практика по идеям Трансерфинга: аудио с сопровождением и гайд для вашей рабочей ситуации.",
  robots: { index: false, follow: false },
  openGraph: {
    title: "Снизить важность. Вернуть себе свободу действовать.",
    description: "Бесплатная аудиопрактика и гайд по идеям Трансерфинга реальности. Получите в Telegram.",
    url: "https://zeland.it.com/test",
  },
};
export default function TestPage() { return <PracticeLanding />; }
