import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../redux-toolkit/store";
import { setNews, addNews } from "../redux-toolkit/mainSlice";
import { Card, Empty, Button, Modal, Form, Input, message } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { News } from "../interface/interface";
import { Link } from "react-router-dom";

const { TextArea } = Input;

export default function NewsPage() {
  const dispatch = useDispatch();
  const { news, user, isAuthenticated } = useSelector((state: RootState) => state.main);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();

  const isAdmin = isAuthenticated && user && (
    ((user as any)?.login?.toLowerCase() === "admin") || 
    (user?.email?.toLowerCase() === "admin@autosalon.com")
  );

  useEffect(() => {
    const newsJson = localStorage.getItem("news");
    if (newsJson) {
      const newsData: News[] = JSON.parse(newsJson);
      dispatch(setNews(newsData));
    } else {
      const initialNews: News[] = [
        {
          id: "1",
          title: "Новая коллекция автомобилей 2024",
          content:
            "Мы рады представить нашу новую коллекцию автомобилей 2024 года. В каталоге появились модели от ведущих производителей с улучшенными характеристиками и современным дизайном.\n\n" +
            "В этом году мы значительно расширили наш ассортимент, добавив новые модели от таких брендов, как BMW, Mercedes-Benz, Audi и других премиальных марок. Каждый автомобиль проходит тщательную проверку качества перед тем, как попасть в наш каталог.\n\n" +
            "Особое внимание мы уделили экологичности - в коллекции появились гибридные и электрические модели, которые сочетают в себе высокую производительность и заботу об окружающей среде.\n\n" +
            "Все автомобили из новой коллекции доступны для бронирования уже сейчас. Посетите наш каталог, чтобы ознакомиться с полным ассортиментом и выбрать идеальный автомобиль для себя.",
          image: "",
          date: new Date().toISOString(),
          author: "Администратор",
        },
        {
          id: "2",
          title: "Специальные предложения на лето",
          content:
            "Только этим летом действуют специальные скидки на бронирование автомобилей. Успейте забронировать понравившуюся модель по выгодной цене!\n\n" +
            "С 1 июня по 31 августа 2024 года мы предлагаем специальные условия для наших клиентов:\n\n" +
            "• Скидка 10% на все автомобили премиум-класса\n" +
            "• Бесплатная доставка автомобиля в пределах города\n" +
            "• Дополнительная гарантия на 3 месяца\n" +
            "• Бесплатный тест-драйв на 2 часа\n\n" +
            "Акция действует при бронировании на срок от 7 дней. Количество автомобилей по специальной цене ограничено, поэтому рекомендуем не откладывать решение.\n\n" +
            "Для получения дополнительной информации свяжитесь с нашими менеджерами по телефону или посетите наш офис.",
          image: "",
          date: new Date(Date.now() - 86400000).toISOString(),
          author: "Администратор",
        },
        {
          id: "3",
          title: "Открытие нового филиала",
          content:
            "Мы рады сообщить об открытии нового филиала в центре города. Теперь вы можете посетить нас в более удобном месте и получить профессиональную консультацию.\n\n" +
            "Новый офис расположен по адресу: ул. Центральная, д. 15, и работает ежедневно с 9:00 до 21:00. В новом филиале представлен расширенный каталог автомобилей, а также работает команда опытных консультантов, готовых помочь вам выбрать идеальный автомобиль.\n\n" +
            "В честь открытия мы подготовили специальную программу:\n\n" +
            "• Экскурсия по новому офису\n" +
            "• Презентация новых моделей\n" +
            "• Розыгрыш призов среди посетителей\n" +
            "• Бесплатные консультации по выбору автомобиля\n\n" +
            "Приглашаем всех желающих посетить наш новый филиал и стать частью нашего сообщества автолюбителей!",
          image: "",
          date: new Date(Date.now() - 172800000).toISOString(),
          author: "Администратор",
        },
      ];
      dispatch(setNews(initialNews));
      localStorage.setItem("news", JSON.stringify(initialNews));
    }
  }, [dispatch]);

  const handleAddNews = async (values: { title: string; content: string; image?: string }) => {
    const newNews: News = {
      id: Date.now().toString(),
      title: values.title,
      content: values.content,
      image: values.image || "",
      date: new Date().toISOString(),
      author: user?.name || "Администратор",
    };

    dispatch(addNews(newNews));

    const updatedNews = [newNews, ...news];
    localStorage.setItem("news", JSON.stringify(updatedNews));

    message.success("Новость успешно добавлена!");
    setIsModalVisible(false);
    form.resetFields();
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800">Новости</h1>
          {isAdmin && (
            <Button
              type="primary"
              icon={<PlusOutlined />}
              size="large"
              onClick={() => setIsModalVisible(true)}
            >
              Добавить новость
            </Button>
          )}
        </div>

        {news.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {news.map((item) => (
              <Link key={item.id} to={`/news/${item.id}`} className="block h-full">
                <Card
                  hoverable
                  className="h-full"
                  cover={
                    <div className="h-48 bg-gray-200 flex items-center justify-center overflow-hidden">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="text-gray-400 text-4xl">📰</div>
                      )}
                    </div>
                  }
                >
                  <Card.Meta
                    title={item.title}
                    description={
                      <div>
                        <p className="text-gray-600 mb-2 line-clamp-3">
                          {item.content}
                        </p>
                        <div className="flex justify-between items-center text-sm text-gray-500 mt-4">
                          <span>{new Date(item.date).toLocaleDateString("ru-RU")}</span>
                          <span>{item.author}</span>
                        </div>
                      </div>
                    }
                  />
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <Empty
            description="Новости отсутствуют"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        )}

        {/* Модальное окно для добавления новости */}
        <Modal
          title="Добавить новость"
          open={isModalVisible}
          onCancel={() => {
            setIsModalVisible(false);
            form.resetFields();
          }}
          footer={null}
          width={800}
        >
          <Form
            form={form}
            layout="vertical"
            onFinish={handleAddNews}
          >
            <Form.Item
              name="title"
              label="Заголовок"
              rules={[{ required: true, message: "Введите заголовок новости" }]}
            >
              <Input size="large" placeholder="Введите заголовок новости" />
            </Form.Item>

            <Form.Item
              name="content"
              label="Содержание"
              rules={[{ required: true, message: "Введите содержание новости" }]}
            >
              <TextArea
                rows={10}
                placeholder="Введите текст новости..."
                showCount
                maxLength={5000}
              />
            </Form.Item>

            <Form.Item
              name="image"
              label="URL изображения (необязательно)"
            >
              <Input 
                size="large" 
                placeholder="https://example.com/image.jpg" 
              />
            </Form.Item>

            <Form.Item>
              <div className="flex justify-end gap-3">
                <Button onClick={() => {
                  setIsModalVisible(false);
                  form.resetFields();
                }}>
                  Отмена
                </Button>
                <Button type="primary" htmlType="submit">
                  Добавить новость
                </Button>
              </div>
            </Form.Item>
          </Form>
        </Modal>
      </div>
    </div>
  );
}




