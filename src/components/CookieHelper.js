import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

export default function CookieHelper() {
    const [showHelp, setShowHelp] = useState(false);
    const { language } = useLanguage();

    const steps = language === 'zh' ? [
        '1. 打开币安网站并登录账号',
        '2. 按 F12 打开开发者工具',
        '3. 进入 Console（控制台）标签',
        '4. 输入以下命令并回车：',
        '   document.cookie',
        '5. 复制输出的完整内容',
        '6. 粘贴到上面的 Cookies 输入框'
    ] : [
        '1. Open Binance website and login',
        '2. Press F12 to open DevTools',
        '3. Go to Console tab',
        '4. Type this command and press Enter:',
        '   document.cookie',
        '5. Copy the entire output',
        '6. Paste into the Cookies field above'
    ];

    return (
        <div style={{ marginTop: '1rem' }}>
            <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowHelp(!showHelp)}
                style={{ width: '100%', fontSize: '0.85rem' }}
            >
                {language === 'zh' ? '❓ 如何获取 Cookies？' : '❓ How to get Cookies?'}
            </button>

            {showHelp && (
                <div style={{
                    marginTop: '1rem',
                    padding: '1rem',
                    backgroundColor: 'rgba(252, 213, 53, 0.1)',
                    border: '1px solid rgba(252, 213, 53, 0.3)',
                    borderRadius: '8px',
                    fontSize: '0.9rem'
                }}>
                    {steps.map((step, index) => (
                        <div key={index} style={{
                            marginBottom: index === steps.length - 1 ? 0 : '0.5rem',
                            fontFamily: step.includes('document.cookie') ? 'monospace' : 'inherit',
                            color: step.includes('document.cookie') ? 'var(--primary-color)' : 'inherit',
                            paddingLeft: step.includes('document.cookie') ? '1rem' : 0
                        }}>
                            {step}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
