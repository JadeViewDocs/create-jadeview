use jadeview::{Error, JadeUIApp, WebViewSettings, Window};
use serde_json::{Value, json};
use std::path::Path;
use url::Url;

const DEV_ORIGIN: &str = "http://127.0.0.1:5173";
const DIST: &str = "../web/dist";
const APP_NAME: &str = "{{PROJECT}}";

fn echo(payload: Value) -> jadeview::Result<Value> {
    let message = payload
        .get("message")
        .and_then(Value::as_str)
        .map(str::trim)
        .filter(|text| !text.is_empty())
        .ok_or_else(|| Error::message("Enter a message before sending."))?;
    if message.chars().count() > 400 {
        return Err(Error::message("Messages must be 400 characters or fewer."));
    }
    Ok(json!({ "message": message }))
}

fn main() -> jadeview::Result<()> {
    let dev = match std::env::args().skip(1).collect::<Vec<_>>().as_slice() {
        [] => false,
        [flag] if flag == "--dev" => true,
        _ => return Err(Error::message("Usage: cargo run -- [--dev]")),
    };
    let mut app = JadeUIApp::new(APP_NAME)
        .name(APP_NAME)
        .data_dir("../.jadeview/rust")
        .devtools(dev)
        .on_ipc("echo", |_, payload| echo(payload));
    if !dev {
        if !Path::new(DIST).join("index.html").is_file() {
            return Err(Error::message(
                "Build the frontend with npm run build first.",
            ));
        }
        app = app.frontend(DIST);
    }
    let app = app.initialize()?;
    let window = Window::new(APP_NAME).size(980, 660).min_size(285, 360);
    let (window, allowed) = if dev {
        (window.url(DEV_ORIGIN), DEV_ORIGIN.to_owned())
    } else {
        let entry = Url::parse(&app.frontend_url("index.html")?)
            .map_err(|error| Error::message(error.to_string()))?;
        let name = entry
            .host_str()
            .filter(|_| entry.scheme() == "jade")
            .ok_or_else(|| Error::message("Expected a JadeView protocol address."))?;
        (
            window.page("index.html"),
            format!("jade://{name},https://jade.{name}"),
        )
    };
    let _window = window
        .settings(WebViewSettings::default().ipc_allowed_origins(allowed))
        .show()?;
    app.run()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn echo_validates_message() {
        assert_eq!(
            echo(json!({ "message": " jade " })).unwrap()["message"],
            "jade"
        );
        assert!(echo(json!({ "message": "  " })).is_err());
        assert!(echo(json!({ "message": 42 })).is_err());
        assert!(echo(json!({ "message": "x".repeat(401) })).is_err());
    }
}
