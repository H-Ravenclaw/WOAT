import { useState } from "react";
import { ChangeEvent, KeyboardEvent } from "react";
import { useAuthStore } from "@/stores/authStore";
import { login as loginApi, config } from "@woat/shared";
import SpotLight from "./spotlight";
import "./style.scss";

type UIProps = {
  onSuccess?: (user: any, token: string) => void
}

export default function UI({ onSuccess }: UIProps) {
  // App title from config
  const appTitle = config.app.name

  const [username, updateUsername] = useState("");
  const [password, updatePassword] = useState("");
  const [warnning, updateWarnning] = useState("");
  const [loading, setLoading] = useState(false);

  const loginStore = useAuthStore((s) => s.login);

  function changeUsername(event: ChangeEvent<HTMLInputElement>) {
    updateUsername(event.target.value);
  }
  function changePassword(event: ChangeEvent<HTMLInputElement>) {
    updatePassword(event.target.value);
  }
  function login() {
    if (!username) {
      updateWarnning("请输入用户名");
      return false;
    }
    if (!password) {
      updateWarnning("请输入密码");
      return false;
    }

    setLoading(true);
    updateWarnning("");
    loginApi({ username, password })
      .then((res: any) => {
        const token = res?.access_token
        const user = res?.user
        if (token) {
          loginStore(user as any, token)
        }
        // Cookie 会话模式：请求成功即视为登录成功
        onSuccess?.(user, token)
      })
      .catch((err: any) => {
        const msg = err?.message || "登录失败，请稍后重试";
        updateWarnning(msg);
      })
      .finally(() => setLoading(false));
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" && !loading) {
      login();
    }
  }

  return (
    <>
      <div className="login_ui">
        <div className="title">{ appTitle }</div>
        <SpotLight />
        <div className="login_page">
          <div className="box">
            <div className="login">
              <div className="loginBox">
                <div className="loginContent">
                  <h2>
                    <i className="fa-solid fa-microchip"></i>
                    <span>LOGIN</span>
                    <i className="fa-solid fa-right-to-bracket"></i>
                  </h2>
                  <div className="form">
                    <div className="loginForm">
                      <input
                        type="text"
                        placeholder=" "
                        value={username}
                        onChange={changeUsername}
                        onKeyDown={handleKeyDown}
                      />
                      <div className="underline"></div>
                      <label>账号</label>
                    </div>
                    <div className="loginForm">
                      <input
                        type="password"
                        placeholder=" "
                        value={password}
                        onChange={changePassword}
                        onKeyDown={handleKeyDown}
                      />
                      <div className="underline"></div>
                      <label>密码</label>
                    </div>
                  </div>
                  <div className="warning">
                    {warnning ? (
                      <div className="warningContent">
                        <svg
                          viewBox="0 0 1024 1024"
                          version="1.1"
                          xmlns="http://www.w3.org/2000/svg"
                          width="200"
                          height="200"
                        >
                          <path d="M931.616 576.992h-111.328v-19.072c0-10.848-0.608-21.44-1.696-31.904h113.12a25.6 25.6 0 0 1 25.664 25.536 25.6 25.6 0 0 1-25.76 25.44z m-183.776-214.656a304.224 304.224 0 0 0-36.704-36.224l82.304-81.728c10.112-10.08 26.528-10.08 36.64 0s10.08 26.4 0 36.352l-82.24 81.6z m21.024 503.68h59.968a25.6 25.6 0 1 1 0 51.104H195.04a25.568 25.568 0 1 1 0-51.104h59.968V560c0-140.864 115.072-255.072 256.992-255.072s256.992 114.208 256.992 255.072l-0.128 306.016z m-51.296-289.024c0-112.64-92.064-204.064-205.568-204.064-113.472 0-205.536 91.328-205.536 204.064v288.992h411.104v-288.992z m-201.056-108.608a25.856 25.856 0 0 1 36.384 0 25.376 25.376 0 0 1 0 36.128L497.056 560h92.32a25.536 25.536 0 0 1 23.584 35.52 26.24 26.24 0 0 1-6.304 26.624l-100.704 100a27.008 27.008 0 0 1-37.824 0 26.304 26.304 0 0 1 0-37.472l74.176-73.6h-90.016a24.736 24.736 0 0 1-11.936-3.296 25.408 25.408 0 0 1-20.672-6.944 25.536 25.536 0 0 1 0-36.128l96.832-96.32z m-29.92-213.216V134.752c0-14.112 11.552-25.536 25.664-25.536a25.6 25.6 0 0 1 25.664 25.536v120.416a318.016 318.016 0 0 0-25.92-1.312c-8.64 0.128-17.024 0.736-25.408 1.312z m-206.176 102.56L197.088 275.008a25.376 25.376 0 0 1 0-36 25.856 25.856 0 0 1 36.384 0l83.936 83.328a295.328 295.328 0 0 0-36.992 35.392z m-76.736 200.224v19.072H92.256c-14.208 0-25.664-11.424-25.664-25.536s11.552-25.536 25.664-25.536h113.12c-1.088 10.56-1.696 21.152-1.696 32z"></path>
                        </svg>
                        <p>{warnning}</p>
                      </div>
                    ) : null}
                  </div>
                  <button onClick={login} disabled={loading}>
                    {loading ? "登录中..." : "登陆"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* <div className="owner">XXXXXXXX有限公司</div> */}
        {/* <div className="owner">锦州维仪利诚气象数据有限公司</div> */}
        <div className="icp">辽ICP备2024020452号-8</div>
        <div className="copyright">
          Earth maps materials from: Solar System Scope
        </div>
      </div>
    </>
  );
}