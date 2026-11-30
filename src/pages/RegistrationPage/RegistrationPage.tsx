import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { Button, Icon, Notice } from '../../components';
import { register } from '../../Api';
import { useAuth } from '../../Hooks/useAuth';

// Каркас (левая часть, вкладки, поля, кнопки) такой же, как у страницы входа,
// поэтому берём классы login-page__* оттуда, а здесь добавляем только своё.
import '../LoginPage/LoginPage.scss';
import './RegistrationPage.scss';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

interface FieldErrors {
  name?: string;
  email?: string;
  password?: string;
  terms?: string;
}

interface NoticeState {
  id: number;
  type: 'info' | 'error';
  message: string;
}

const FEATURES = [
  { icon: 'book-ohra', label: 'Ваша книжная полка' },
  { icon: 'save', label: 'Цитаты и заметки' },
  { icon: 'progress', label: 'История чтения' },
] as const;

export const RegistrationPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, loading: authLoading } = useAuth();

  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [accepted, setAccepted] = useState<boolean>(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [notice, setNotice] = useState<NoticeState | null>(null);

  // Уже вошли — регистрироваться незачем
  if (!authLoading && isAuthenticated) {
    return <Navigate to={'/library'} replace />;
  }

  const showNotice = (type: NoticeState['type'], message: string) => {
    setNotice({ id: Date.now(), type, message });
  };

  // Когда пользователь правит поле, убираем его ошибку
  const clearError = (field: keyof FieldErrors) => {
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async () => {
    if (submitting) return;

    const errors: FieldErrors = {};
    if (!name.trim()) errors.name = 'Введите имя';
    if (!EMAIL_RE.test(email.trim())) errors.email = 'Введите корректную электронную почту';
    if (password.length < MIN_PASSWORD_LENGTH) {
      errors.password = `Пароль должен содержать не менее ${MIN_PASSWORD_LENGTH} символов`;
    }
    if (!accepted) errors.terms = 'Нужно принять условия использования';

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    setNotice(null);

    try {
      await register(name.trim(), email.trim(), password);
      navigate('/library', { replace: true });
    } catch (err: unknown) {
      const taken = err instanceof Error && err.message === 'Email already exists';
      showNotice(
        'error',
        taken ? 'Эта почта уже зарегистрирована' : 'Не удалось создать аккаунт. Попробуйте позже'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const onFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void handleSubmit();
  };

  return (
    <div className={'login-page'}>
      {notice && (
        <div className={'login-page__notice'}>
          <Notice key={notice.id} type={notice.type} message={notice.message} />
        </div>
      )}

      <aside className={'login-page__aside'}>
        <Link to={'/'} className={'login-page__logo'}>
          <Icon type={'polka-bordo'} styleWidth={'24px'} classNameIcon={'login-page__logo-icon'} />
          <span>Полка</span>
        </Link>

        <div className={'login-page__hero'}>
          <h1>
            Книги становятся
            <br />
            ближе, когда
            <br />
            у них есть место.
          </h1>
          <p>
            Создайте свою библиотеку — и возвращайтесь
            <br />
            к историям, которые важны именно вам.
          </p>
          <ul className={'login-page__features'}>
            {FEATURES.map((feature) => (
              <li key={feature.icon} className={'login-page__feature'}>
                <span className={'login-page__feature-icon'}>
                  <Icon type={feature.icon} styleWidth={'14px'} />
                </span>
                {feature.label}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <main className={'login-page__content'}>
        <Link to={'/'} className={'login-page__back'}>
          ← На главную
        </Link>

        <div className={'login-page__box'}>
          <h2 className={'login-page__title'}>Создайте аккаунт</h2>
          <p className={'login-page__subtitle'}>Ваша личная библиотека начинается здесь.</p>

          <div className={'login-page__tabs'} role={'tablist'}>
            <button
              type={'button'}
              role={'tab'}
              aria-selected={false}
              className={'login-page__tab'}
              onClick={() => navigate('/login')}
            >
              Вход
            </button>
            <button
              type={'button'}
              role={'tab'}
              aria-selected={true}
              className={'login-page__tab login-page__tab_active'}
            >
              Регистрация
            </button>
          </div>

          <form className={'login-page__form'} onSubmit={onFormSubmit} noValidate>
            <div className={'login-page__field'}>
              <label className={'login-page__label'} htmlFor={'register-name'}>
                Ваше имя
              </label>
              <input
                id={'register-name'}
                className={`login-page__input${fieldErrors.name ? ' login-page__input_error' : ''}`}
                type={'text'}
                autoComplete={'name'}
                placeholder={'Как к вам обращаться'}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  clearError('name');
                }}
              />
              {fieldErrors.name && <p className={'login-page__error'}>{fieldErrors.name}</p>}
            </div>

            <div className={'login-page__field'}>
              <label className={'login-page__label'} htmlFor={'register-email'}>
                Электронная почта
              </label>
              <input
                id={'register-email'}
                className={`login-page__input${fieldErrors.email ? ' login-page__input_error' : ''}`}
                type={'email'}
                autoComplete={'email'}
                placeholder={'name@example.com'}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearError('email');
                }}
              />
              {fieldErrors.email && <p className={'login-page__error'}>{fieldErrors.email}</p>}
            </div>

            <div className={'login-page__field'}>
              <label className={'login-page__label'} htmlFor={'register-password'}>
                Пароль
              </label>
              <input
                id={'register-password'}
                className={`login-page__input${fieldErrors.password ? ' login-page__input_error' : ''}`}
                type={'password'}
                autoComplete={'new-password'}
                placeholder={`Не менее ${MIN_PASSWORD_LENGTH} символов`}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  clearError('password');
                }}
              />
              {fieldErrors.password ? (
                <p className={'login-page__error'}>{fieldErrors.password}</p>
              ) : (
                <p className={'registration-page__hint'}>
                  Используйте не менее {MIN_PASSWORD_LENGTH} символов
                </p>
              )}
            </div>

            <div className={'registration-page__terms'}>
              <label className={'login-page__remember'}>
                <input
                  type={'checkbox'}
                  checked={accepted}
                  onChange={(e) => {
                    setAccepted(e.target.checked);
                    clearError('terms');
                  }}
                />
                <span>Принимаю условия использования и политику конфиденциальности</span>
              </label>
              {fieldErrors.terms && <p className={'login-page__error'}>{fieldErrors.terms}</p>}
            </div>

            {/* Button — это div, поэтому Enter в полях отправляет форму через скрытую submit-кнопку */}
            <button type={'submit'} hidden />

            <div className={'login-page__submit'}>
              <Button
                type={'added'}
                label={submitting ? 'Создаём...' : 'Создать аккаунт'}
                width={'100%'}
                onClick={() => void handleSubmit()}
              />
            </div>
          </form>
        </div>

        <p className={'login-page__terms'}>Создавая аккаунт, вы сможете хранить свои книги и заметки</p>
      </main>
    </div>
  );
};