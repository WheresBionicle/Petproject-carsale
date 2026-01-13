import { useParams, Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { RootState } from "../redux-toolkit/store";
import { Card, Button, Tag } from "antd";
import { ArrowLeftOutlined, CalendarOutlined, UserOutlined } from "@ant-design/icons";
import dayjs from "dayjs";

export default function NewsDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { news } = useSelector((state: RootState) => state.main);

  const newsItem = news.find((item) => item.id === id);

  if (!newsItem) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="max-w-md w-full text-center">
          <p className="text-xl mb-4">Новость не найдена</p>
          <Link to="/news">
            <Button type="primary">Вернуться к новостям</Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <Link to="/news">
          <Button 
            type="default" 
            icon={<ArrowLeftOutlined />} 
            className="mb-6"
          >
            Назад к новостям
          </Button>
        </Link>

        <article className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Изображение */}
          {newsItem.image ? (
            <div className="h-96 bg-gray-200 overflow-hidden">
              <img
                src={newsItem.image}
                alt={newsItem.title}
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="h-64 bg-gradient-to-r from-green-600 to-green-800 flex items-center justify-center">
              <div className="text-white text-6xl">📰</div>
            </div>
          )}

          {/* Контент */}
          <div className="p-8">
            <h1 className="text-4xl font-bold mb-6 text-gray-800">
              {newsItem.title}
            </h1>

            {/* Метаинформация */}
            <div className="flex flex-wrap items-center gap-4 mb-8 pb-6 border-b">
              <Tag icon={<CalendarOutlined />} color="green">
                {dayjs(newsItem.date).format("DD.MM.YYYY")}
              </Tag>
              <Tag icon={<UserOutlined />} color="blue">
                {newsItem.author}
              </Tag>
            </div>

            {/* Текст новости */}
            <div className="prose prose-lg max-w-none">
              <p className="text-gray-700 text-lg leading-relaxed whitespace-pre-line">
                {newsItem.content}
              </p>
            </div>

            {/* Кнопка возврата */}
            <div className="mt-8 pt-6 border-t">
              <Link to="/news">
                <Button type="primary" size="large" block>
                  Вернуться к списку новостей
                </Button>
              </Link>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}















