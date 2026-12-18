import { useContext, useEffect, useState } from "react";
import SiteButton from "../../features/buttons/SiteButton";
import ButtonTypes from "../../features/buttons/types/ButtonTypes";
import UserDao from "../../entities/user/api/UserDao";
import { AppContext } from "../../features/app_context/AppContext";
import Profile from "./ui/Profile";
import GlobalState from "../../features/global_state/GlobalState";
import { ModalIcon } from "../../features/modal/ModalIcon";
import type { UserType } from "../../entities/user/model/UserType";
import type ISignupData from "../../entities/user/model/ISignupData";

// Перевірка форми реєстрації, правила узгоджені з бекендом
// (UserSignupFormModel.validate). null - форма правильна
function signupError(d:ISignupData):string|null {
    const name = d.name.trim();
    if(name.length < 2 || d.name.length > 64) return "Ім'я: від 2 до 64 символів";
    if(d.email.length > 128 || !/^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(d.email)) return "Некоректна адреса E-mail";
    if(!/^[A-Za-z0-9_.-]{3,64}$/.test(d.login)) return "Логін: від 3 до 64 символів, лише латинські літери, цифри та _ . -";
    if(d.password.trim().length == 0 || d.password.length < 6) return "Пароль: щонайменше 6 символів";
    if(d.password != d.repeat) return "Паролі не збігаються";
    if(!d.isAgree) return "Необхідна згода з політикою конфіденційності";
    return null;
}

// Встановлення стану "користувач увійшов" - спільне для форми входу та реєстрації
function useSignIn() {
    const {setUser} = useContext(AppContext);
    return (user:UserType, remember:boolean) => {
        // зберігаємо одержану інформацію у постійному сховищі
        if(remember) {
            window.localStorage.setItem("user-231", JSON.stringify(user));
        }
        // змінюємо стан застосунку
        GlobalState.token = user.token;
        setUser(user);
    };
}

export default function Auth() {
    const {user} = useContext(AppContext);
    return user == null ? <AuthPage /> : <Profile />;
}

function AuthPage() {
    const [pageMode, setPageMode] = useState(1);
    return <>
    <div className="text-center">
        <SiteButton 
            text="Автентифікація"
            action={() => setPageMode(1)}
            buttonType={ButtonTypes.Red}
            />
        &emsp;    
        <SiteButton 
            text="Реєстрація"
            action={() => setPageMode(2)}
            buttonType={ButtonTypes.White}
            />
    </div>
        <hr />
        {pageMode == 1 ? <AuthForm /> : <SignUp onLoginRequired={() => setPageMode(1)} />}
    </>
}



function SignUp({onLoginRequired}:{onLoginRequired:() => void}) {
    const {setBusy, showModal, showToast} = useContext(AppContext);
    const signIn = useSignIn();
    const [signupData, setSignupData] = useState<ISignupData>({
        name: "", email: "", login: "", password: "", repeat: "", isAgree: false,        
    });    
    const isFormValid = signupError(signupData) == null;

    const showError = (message:string) => showModal({
        title: "Реєстрація",
        message,
        icon: ModalIcon.warning,
        buttons: [{title: "Закрити"}],
    });

    const onRegister = () => {
        const error = signupError(signupData);
        if(error) {
            showError(error);
            return;
        }
        setBusy(true);
        UserDao.signUp(signupData)
        .then(async r => {
            if(r.status.isOk) {
                // одразу входимо з введеними логіном і паролем
                const user = await UserDao
                    .authenticate(signupData.login, signupData.password)
                    .catch(err => { console.error(err); return null; });
                if(user) {
                    signIn(user, true);
                    showToast({message: "Реєстрація успішна, вітаємо!"});
                }
                else {
                    // користувача вже створено, тому повторна реєстрація не потрібна
                    showModal({
                        title: "Реєстрація",
                        message: "Реєстрація успішна, але увійти автоматично не вдалося. Увійдіть зі своїм логіном і паролем",
                        icon: ModalIcon.information,
                        buttons: [{title: "Закрити"}],
                    });
                    onLoginRequired();
                }
            }
            else {
                showError(r.status.code == 409 ? "Цей логін уже зайнятий, оберіть інший"
                    : r.status.code == 400 ? "Сервер відхилив дані форми, перевірте їх"
                    : "Виникла помилка, повторіть спробу пізніше");
            }
        })
        .catch(err => {
            console.error(err);
            showError("Не вдалося одержати відповідь сервера, повторіть спробу пізніше");
        })
        .finally(() => setBusy(false));
    };

    return <>
    <h1 className="display-4 text-center">Реєстрація</h1>
    <div className="row mt-4">
        <div className="col col-6 offset-3 text-center">
            
            <div className="input-group mb-3">
                <span className="input-group-text" id="name-addon"><i className="bi bi-person"></i></span>
                <input type="text" className="form-control" placeholder="Name" 
                    value={signupData.name} 
                    onChange={e => setSignupData({...signupData, name: e.target.value})}
                    aria-label="Name" aria-describedby="name-addon"/>
            </div>
            <div className="input-group mb-3">
                <span className="input-group-text" id="email-addon"><i className="bi bi-envelope"></i></span>
                <input type="text" className="form-control" placeholder="Email" 
                    value={signupData.email} 
                    onChange={e => setSignupData({...signupData, email: e.target.value})}
                    aria-label="E-mail" aria-describedby="email-addon"/>
            </div>
            <div className="input-group mb-3">
                <span className="input-group-text" id="login-addon"><i className="bi bi-key"></i></span>
                <input type="text" className="form-control" placeholder="Логін" 
                    value={signupData.login} 
                    onChange={e => setSignupData({...signupData, login: e.target.value})}
                    aria-label="Логін" aria-describedby="login-addon"/>
            </div>

            <div className="input-group mb-3">
                <span className="input-group-text" id="password-addon"><i className="bi bi-unlock2"></i></span>
                <input type="password" className="form-control" placeholder="Пароль" 
                    value={signupData.password} 
                    onChange={e => setSignupData({...signupData, password: e.target.value})}
                    aria-label="Пароль" aria-describedby="password-addon"/>
            </div>
            <div className="input-group mb-3">
                <span className="input-group-text" id="repeat-addon"><i className="bi bi-unlock2"></i></span>
                <input type="password" className="form-control" placeholder="Повтор" 
                    value={signupData.repeat} 
                    onChange={e => setSignupData({...signupData, repeat: e.target.value})}
                    aria-label="Повтор" aria-describedby="repeat-addon"/>
            </div>
            <div>
                <label>
                    <input type="checkbox" checked={signupData.isAgree} className=" mb-3"
                        onChange={e => setSignupData({...signupData, isAgree: e.target.checked})}/>&thinsp;
                    Згоден з політикою конфіденційності сайту
                </label>
            </div>
            
            <SiteButton 
                text="Реєстрація"
                action={onRegister}
                buttonType={isFormValid ? ButtonTypes.Red : ButtonTypes.White}
                />
        </div>
    </div>
    </>;
}

function AuthForm() {
    const {setBusy} = useContext(AppContext);
    const signIn = useSignIn();

    const [login, setLogin] = useState<string>("");
    const [password, setPassword] = useState<string>("");
    const [isFormValid, setFormValid] = useState<boolean>(false);
    const [remember, setRemember] = useState(true);

    useEffect(() => {
        setFormValid(login.length > 2 && password.length > 2);
    }, [login, password]);

    const onAuthClick = () => {
        setBusy(true);
        UserDao
            .authenticate(login, password)
           .then(res => {
    console.log("AUTH RESULT:", res);

    if(res == null) {
                    GlobalState.token = null;
                    alert("У вході відмовлено");
                }
                else {
                    signIn(res, remember);
                }
            })
            .finally(() => {
                setBusy(false);
            });
    };

    return <>
    <h1 className="display-4 text-center">Автентифікація</h1>
    <div className="row mt-4">
        <div className="col col-6 offset-3 text-center">
            
            <div className="input-group mb-3">
                <span className="input-group-text" id="login-addon"><i className="bi bi-key"></i></span>
                <input type="text" className="form-control" placeholder="Логін" 
                    value={login} onChange={e => setLogin(e.target.value)}
                    aria-label="Логін" aria-describedby="login-addon"/>
            </div>

            <div className="input-group mb-3">
                <span className="input-group-text" id="password-addon"><i className="bi bi-unlock2"></i></span>
                <input type="password" className="form-control" placeholder="Пароль" 
                    value={password} onChange={e => setPassword(e.target.value)}
                    aria-label="Пароль" aria-describedby="password-addon"/>
            </div>
            <div>
                <label>
                    <input type="checkbox" checked={remember} className=" mb-3"
                        onChange={e => setRemember(e.target.checked)}/>&thinsp;
                    Запам'ятати
                </label>
            </div>
            
            <SiteButton 
                text="Вхід"
                action={onAuthClick}
                buttonType={isFormValid ? ButtonTypes.Red : ButtonTypes.White}
                />
        </div>
    </div>
    </>;
}
