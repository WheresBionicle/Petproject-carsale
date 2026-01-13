import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Form, Input, Button, message } from "antd";
import { UserOutlined, LockOutlined } from "@ant-design/icons";
import { setUser } from "../redux-toolkit/mainSlice";
import { apiService } from "../services/api";

export default function LoginForm() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values: { login: string; password: string }) => {
    setLoading(true);
    try {
      const response = await apiService.login({
        login: values.login,
        password: values.password,
      });
      
      // Формируем полное имя из трех полей
      const nameParts = [
        response.user.last_name,
        response.user.first_name,
        response.user.middle_name
      ];
      const fullName = nameParts.filter(p => p).join(" ") || response.user.full_name || response.user.login;
      
      // Преобразуем ответ в формат User
      const user = {
        id: response.user.id.toString(),
        email: response.user.email,
        password: "", // Не сохраняем пароль
        name: fullName,
        first_name: response.user.first_name,
        last_name: response.user.last_name,
        middle_name: response.user.middle_name,
        phone: "", 
        login: response.user.login, // Сохраняем логин для проверки админа
        date_of_birth: response.user.date_of_birth || undefined, 
      };
      
      dispatch(setUser(user));
      message.success("Вход выполнен успешно!");
      navigate("/");
    } catch (error: any) {
      message.error(error.message || "Неверный логин или пароль");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 py-12 px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
        <h2 className="text-3xl font-bold text-center mb-8 text-gray-800">
          Вход в систему
        </h2>
        
        <Form
          name="login"
          onFinish={onFinish}
          layout="vertical"
          size="large"
        >
          <Form.Item
            name="login"
            rules={[
              { required: true, message: "Введите логин" },
            ]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="Логин"
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[{ required: true, message: "Введите пароль" }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Пароль"
            />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              block
              loading={loading}
              className="bg-green-600 hover:bg-green-700"
            >
              Войти
            </Button>
          </Form.Item>
        </Form>

        <div className="text-center mt-4">
          <span className="text-gray-600">Нет аккаунта? </span>
          <button
            onClick={() => navigate("/register")}
            className="text-green-600 hover:underline"
          >
            Зарегистрироваться
          </button>
        </div>
      </div>
    </div>
  );
}

