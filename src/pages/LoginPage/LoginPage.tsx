import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { Button, Icon, Notice } from '../../components';
import { login } from '../../Api';
import { useAuth } from '../../Hooks/useAuth';

import './LoginPage.scss';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FieldErrors {
  email?: string;
  password?: string; 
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

const EyeIcon = ({ crossed }: { crossed: boolean }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12z" />
    <circle cx="12" cy="12" r="3" />
    {crossed && <path d="M3 3l18 18" />}
  </svg>
);

export const LoginPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, loading: authLoading } = useAuth();

  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [remember, setRemember] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [notice, setNotice] = useState<NoticeState | null>(null);

  if (!authLoading && isAuthenticated) {
    return <Navigate to={'/library'} replace />;
  }

  const showNotice = (type: NoticeState['type'], message: string) => {
    setNotice({ id: Date.now(), type, message });
  };

  const handleSubmit = async () => {
    if (submitting) return;

    const errors: FieldErrors = {};
    if (!EMAIL_RE.test(email.trim())) errors.email = 'Введите корректную электронную почту';
    if (!password) errors.password = 'Введите пароль';

    setFieldErrors(errors);
    if (errors.email || errors.password) return;

    setSubmitting(true);
    setNotice(null);

    try {
      await login(email.trim(), password);
      navigate('/library', { replace: true });
    } catch (err: unknown) {
      const invalid = err instanceof Error && err.message === 'Invalid credentials';
      showNotice('error', invalid ? 'Неверная почта или пароль' : 'Не удалось войти. Попробуйте позже');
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
          <h2 className={'login-page__title'}>С возвращением</h2>
          <p className={'login-page__subtitle'}>Войдите, чтобы продолжить читать и вести свою полку.</p>

          <div className={'login-page__tabs'} role={'tablist'}>
            <button
              type={'button'}
              role={'tab'}
              aria-selected={true}
              className={'login-page__tab login-page__tab_active'}
            >
              Вход
            </button>
            <button
              type={'button'}
              role={'tab'}
              aria-selected={false}
              className={'login-page__tab'}
              onClick={() => navigate('/registration')}
            >
              Регистрация
            </button>
          </div>

          <form className={'login-page__form'} onSubmit={onFormSubmit} noValidate>
            <div className={'login-page__field'}>
              <label className={'login-page__label'} htmlFor={'login-email'}>
                Электронная почта
              </label>
              <input
                id={'login-email'}
                className={`login-page__input${fieldErrors.email ? ' login-page__input_error' : ''}`}
                type={'email'}
                autoComplete={'email'}
                placeholder={'name@example.com'}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              {fieldErrors.email && <p className={'login-page__error'}>{fieldErrors.email}</p>}
            </div>

            <div className={'login-page__field'}>
              <label className={'login-page__label'} htmlFor={'login-password'}>
                Пароль
              </label>
              <div className={'login-page__password'}>
                <input
                  id={'login-password'}
                  className={`login-page__input${fieldErrors.password ? ' login-page__input_error' : ''}`}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={'current-password'}
                  placeholder={'Введите пароль'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type={'button'}
                  className={'login-page__eye'}
                  aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  <EyeIcon crossed={showPassword} />
                </button>
              </div>
              {fieldErrors.password && <p className={'login-page__error'}>{fieldErrors.password}</p>}
            </div>

            <div className={'login-page__options'}>
              <label className={'login-page__remember'}>
                <input
                  type={'checkbox'}
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                <span>Запомнить меня</span>
              </label>
              <a
                href={'#'}
                className={'login-page__forgot'}
                onClick={(e) => {
                  e.preventDefault();
                  showNotice('info', 'Восстановление пароля скоро появится');
                }}
              >
                Забыли пароль?
              </a>
            </div>

            <button type={'submit'} hidden />

            <div className={'login-page__submit'}>
              <Button
                type={'added'}
                label={submitting ? 'Входим...' : 'Войти'}
                width={'100%'}
                onClick={() => void handleSubmit()}
              />
            </div>
          </form>

          <div className={'login-page__divider'}>
            <span>или продолжить с</span>
          </div>

          <div className={'login-page__google'}>
            <Button
              type={'default'}
              label={'Продолжить с Google'}
              width={'100%'}
              onClick={() => showNotice('info', 'Вход через Google скоро появится')}
            />
          </div>
        </div>

        <p className={'login-page__terms'}>Продолжая, вы соглашаетесь с условиями использования.</p>
      </main>
    </div>
  );
};