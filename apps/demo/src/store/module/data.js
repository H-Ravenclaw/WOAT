const registerSysModule = function (store) {
  store.registerModule('data', {
    namespaced: true,
    state: {
      size: {}, // 当前登录的用户
    },
    getters: {
    },
    mutations: {
    },
    actions: {
      initUser: ({ commit, state }) => {
        return getUser().then((resp) => {
          if (resp) {
            let { data, code, message } = resp;
            if (code == CoreConsts.SuccessCode) {
              state.user = data;
            } else {
              console.error(message || "获取用户失败");
            }
          }
          return {};
        }).catch(reason => reason);
      },
    }
  })
}

export default registerSysModule;