import { useState, type ChangeEvent, type FormEvent } from 'react';

export default function LoginForm() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [submitCount, setSubmitCount] = useState(0);

    function handleEmailChange(event: ChangeEvent<HTMLInputElement>) {
        setEmail(event.currentTarget.value);
    }

    function handlePasswordChange(event: ChangeEvent<HTMLInputElement>) {
        setPassword(event.currentTarget.value);
    }

    // 每次渲染都可以根据现有的两个输入值计算按钮状态。
    const isDisabled = email.trim() === '' || password === '';

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (isDisabled) {
            return;
        }

        // 练习时只记录提交次数，不发送请求或输出密码。
        setSubmitCount(previous => previous + 1);
    }

    return (
        <form onSubmit={handleSubmit} autoComplete="off">
            <h2>Login Practice</h2>
            <p>Use sample data only. No login request will be sent.</p>

            <div>
                <label htmlFor="login-email">Email</label>
                <input
                    id="login-email"
                    type="email"
                    placeholder="student@example.com"
                    value={email}
                    onChange={handleEmailChange}
                    required
                />
            </div>

            <div>
                <label htmlFor="login-password">Practice password</label>
                <input
                    id="login-password"
                    type="password"
                    placeholder="demo123"
                    value={password}
                    onChange={handlePasswordChange}
                    required
                />
            </div>

            <button type="submit" disabled={isDisabled}>
                Log in
            </button>

            <p role="status">Practice submissions: {submitCount}</p>
        </form>
    );
}