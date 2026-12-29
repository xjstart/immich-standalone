# Immich 独立仓库

本仓库的代码来自 [xjstart/immich](https://github.com/xjstart/immich)，上游为 [immich-app/immich](https://github.com/immich-app/immich)。已有 APK 可从 [原仓库 Releases](https://github.com/xjstart/immich/releases) 下载。

## 同步上游

克隆本仓库后，添加上游 remote。已有关联的本地副本可跳过这一步。

```sh
git remote add upstream https://github.com/immich-app/immich.git
```

从官方 `main` 更新本仓库的 `upstream-main`。普通推送只允许快进。

```sh
git fetch upstream main
git push origin FETCH_HEAD:refs/heads/upstream-main
```

准备把更新合入定制分支时，可以先比较 [main 与 upstream-main](https://github.com/xjstart/immich-standalone/compare/main...upstream-main)。

## Android 与 Docker

[Build Android APK](https://github.com/xjstart/immich-standalone/actions/workflows/build-android-apk-fork.yml) 支持推送到 `main` 或手动运行。无签名配置时，构建使用 Android 调试签名并上传 Actions artifact。若要兼容旧 APK 的覆盖安装，请在[仓库 Actions Secrets](https://github.com/xjstart/immich-standalone/settings/secrets/actions) 添加同一套签名配置：`KEY_JKS`、`ALIAS`、`ANDROID_KEY_PASSWORD` 和 `ANDROID_STORE_PASSWORD`。随后可在手动运行时选中 `publish_release`，或设置 Actions 变量 `ANDROID_PUBLISH_RELEASE=true` 以在推送到 `main` 时发布。

[Docker](https://github.com/xjstart/immich-standalone/actions/workflows/docker.yml) 沿用 `ghcr.io/xjstart/immich-server` 和 `ghcr.io/xjstart/immich-machine-learning`。两个包的 **Manage Actions access** 均需授予本仓库 **Write** 权限。
