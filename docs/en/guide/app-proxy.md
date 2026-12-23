# Per-app proxy

The manager lets you send chosen apps in an instance (by package name) through a proxy program on this computer, while every other app goes direct as before. For example, only the overseas server of a game goes through the proxy, and the domestic games and the system stay as they are.

- No VPN: a small program in the instance that runs as root (`modavd-proxyd`, carried by `modavd.exe` and put into the instance at boot) takes the TCP, UDP and DNS of the listed apps. Neither the apps nor the system see a VPN.
- You still run the proxy program (a Clash-style one, for example) on your computer yourself; ModAVD only sends the listed apps' traffic to it.

::: warning No proxy, no network
When the rules are in place but the daemon or the proxy program is gone, the listed apps **have no network**; they never quietly fall back to direct. The exception is a boot where the rules could not be set: if the daemon failed to start, or the instance was not started through ModAVD, the listed apps go direct for that boot.
:::

## What you need

- A proxy program running on your computer, best through its SOCKS5 port or mixed port (7890 and 7897 are common in Clash-style programs), so TCP, UDP and DNS all go through.
- An HTTP proxy also works, but only carries TCP and DNS: the listed apps' UDP does not work, so in-game voice and real-time matches may fail.
- `10.0.2.2` in the instance is `127.0.0.1` on this computer. The proxy program can listen on the local machine only; you do not need to turn on "allow LAN".
- The instance must be started by the manager or the `modavd` CLI to get the proxy. An emulator that another program starts directly, without modavd, does not get it.

## Setting it in the manager

1. Click **⋯** on the instance card → **App proxy**. When the card already shows the cat-head mark, clicking the mark opens it too.
2. Turn on **Use a proxy**.
3. Proxy address:
   - Click **Use system proxy** to take this computer's proxy setting (the environment variables `ALL_PROXY`, `HTTPS_PROXY`, `HTTP_PROXY`, or the proxy set by hand in Windows "Internet Options") and test it;
   - or type an address such as `socks5://127.0.0.1:7890` (the protocol can be left out) and click **Test connection** to see whether the proxy works and supports UDP. The field changes to the protocol that was found (a mixed port written as `http://` is changed to `socks5://`).
   - `127.0.0.1` means this computer; the instance sees it as `10.0.2.2`. Proxies that need a username and password are not supported.
4. Apps using the proxy:
   - While the instance runs, the installed third-party apps and Google Play services are listed; just tick them. Games the manager knows are shown with their Chinese names.
   - While the instance is off, type a package name below (such as `com.example.game`) and click **Add**.
   - Selected apps that are not installed in the instance yet are marked **Not installed. Uses the proxy once installed**. At most 64 apps.
5. Click **Save**. Android 17 instances take it at the next start, Android 14 instances at once while running.

The top of the page shows what the saved setting does now, matching the mark on the card.

::: tip Overseas games that sign in with Google
Also select "Google Play services" (`com.google.android.gms`). When it is not selected, the page says so; click **Select**.
:::

To turn it off, turn **Use a proxy** off and save. The address and the list are kept, so you do not need to enter them again next time.

**From 0.54.0: instance startup.** A new-engine Google Play instance with per-app proxy enabled stays in **Starting**, not **Running**, until the manager confirms the proxy is active for this boot. A previous boot's status is not enough. When connecting to a running instance, the manager warns about and skips unreadable old service records.

## The cat-head mark on the card {#mark}

While the setting is on and the list is not empty, a cat-head mark sits to the right of the instance name, in both the card and the list view. Hover over it to see the details; click it to open the setting.

While the instance runs and the manager window is open, the manager asks the instance for its state about every 30 seconds, and right away after a start, a stop or a change of the setting.

While all is well, the cat head looks like the other marks next to the name, with no color; it turns yellow or red only when something is wrong.

| Look | Meaning |
|---|---|
| No color | The instance is off (hovering shows how many apps go through which proxy from the next start); it is starting or stopping; its state is being read; or it is in effect (hovering says **App proxy is in use**) |
| Yellow | Worth a look, but the listed apps most likely still work: some rules are missing and being put back; the last connection through the proxy failed, but this computer can reach the proxy; or the state could not be read this time |
| Red | The listed apps have **no network or go direct** right now: the proxy cannot be reached; the proxy program in the instance is not running; the rules could not be added; or the setting was saved but did not take effect |

## The CLI and HTTP API {#cli}

For setting it from the command line, see [The CLI](../reference/cli#proxy); for program access, see [Local HTTP API](../reference/http).

## Common problems {#faq}

### The mark is red and says the proxy cannot be reached

- Check that the proxy program is running and the port is right: click **Test connection** on the **App proxy** page, or run `tools\modavd.exe proxy <number> test`.
- The listed apps have no network meanwhile; that is on purpose. Once the proxy program is back you do not need to restart the instance: the mark loses its color after the next connection of a listed app succeeds, and may be yellow until then.

### The mark is yellow and says the last connection through the proxy failed

This computer can reach the proxy; only the listed app's last connection failed. Most likely the server it tried did not answer, or a rule in the proxy program blocked it. If the app works, nothing needs to be done; if it stays this way, look at the proxy program's log.

### The mark is red and says the proxy program stopped or the rules could not be added

Shut the instance down and start it again with the manager or `modavd`. If it stays this way, [report a problem](./feedback): collect the information while the instance runs, and the package includes the state and the log of the proxy program in the instance.

### The game still cannot connect or sign in

- Games that sign in with Google: also list Google Play services.
- Games that use UDP (voice, real-time matches): use the proxy program's SOCKS5 or mixed port, not an HTTP proxy.
- The listed apps get no IPv6; they use IPv4 only.
- An app shown as not installed: the package name may be wrong, or the game's package name differs from what you typed. Open the **App proxy** page while the instance runs and tick it in the listed apps.

### Are apps outside the list affected?

No, they go direct as before.
