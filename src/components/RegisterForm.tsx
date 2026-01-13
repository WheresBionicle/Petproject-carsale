import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Form, Input, Button, message } from "antd";
import { UserOutlined, LockOutlined, MailOutlined } from "@ant-design/icons";
import { setUser } from "../redux-toolkit/mainSlice";
import { apiService } from "../services/api";

export default function RegisterForm() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values: {
    first_name: string;
    last_name: string;
    middle_name?: string;
    email: string;
    password: string;
    login: string;
  }) => {
    setLoading(true);
    try {
      const response = await apiService.register({
        first_name: values.first_name,
        last_name: values.last_name,
        middle_name: values.middle_name || undefined,
        email: values.email,
        login: values.login || values.email.split('@')[0],
        password: values.password,
      });
      

      const nameParts = [
        response.user.last_name,
        response.user.first_name,
        response.user.middle_name
      ];
      const fullName = nameParts.filter(p => p).join(" ") || response.user.full_name || response.user.login;
      
 
      const user = {
        id: response.user.id.toString(),
        email: response.user.email,
        password: "", 
        name: fullName,
        first_name: response.user.first_name,
        last_name: response.user.last_name,
        middle_name: response.user.middle_name,
        phone: "", 
        login: response.user.login, 
        date_of_birth: response.user.date_of_birth || undefined, 
      };
      
      dispatch(setUser(user));
      message.success("Регистрация выполнена успешно!");
      navigate("/");
    } catch (error: any) {
      const errorMessage = error?.message || "Ошибка регистрации";
      message.error(errorMessage);
      console.error("Registration error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 py-12 px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
        <h2 className="text-3xl font-bold text-center mb-8 text-gray-800">
          Регистрация
        </h2>
        
        <Form
          name="register"
          onFinish={onFinish}
          layout="vertical"
          size="large"
        >
          <Form.Item
            name="last_name"
            rules={[{ required: true, message: "Введите фамилию" }]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="Фамилия"
            />
          </Form.Item>

          <Form.Item
            name="first_name"
            rules={[{ required: true, message: "Введите имя" }]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="Имя"
            />
          </Form.Item>

          <Form.Item
            name="middle_name"
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="Отчество (необязательно)"
            />
          </Form.Item>

          <Form.Item
            name="email"
            rules={[
              { required: true, message: "Введите email" },
              { type: "email", message: "Введите корректный email" },
            ]}
          >
            <Input
              prefix={<MailOutlined />}
              placeholder="Email"
            />
          </Form.Item>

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
            rules={[
              { required: true, message: "Введите пароль" },
              { min: 6, message: "Пароль должен содержать минимум 6 символов" },
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Пароль"
            />
          </Form.Item>

          <Form.Item
            name="confirmPassword"
            dependencies={["password"]}
            rules={[
              { required: true, message: "Подтвердите пароль" },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue("password") === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error("Пароли не совпадают"));
                },
              }),
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Подтвердите пароль"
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
              Зарегистрироваться
            </Button>
          </Form.Item>
        </Form>

        <div className="text-center mt-4">
          <span className="text-gray-600">Уже есть аккаунт? </span>
          <button
            onClick={() => navigate("/login")}
            className="text-green-600 hover:underline"
          >
            Войти
          </button>
        </div>
      </div>
    </div>
  );
}




