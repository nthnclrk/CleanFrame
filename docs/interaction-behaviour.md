# Interaction behaviour

## Home

- Dock and Horizon use Left/Right to browse favourites without wrapping. Dock scrolls when needed. Horizon keeps the icons in place. The name moves with the focus indicator. Long names shift inward near the edges of the picture. Up enters the controls beside the clock, starting with Art Mode or the last selected control. Left/Right moves between Art Mode, All apps, Settings and Inputs. Down or Back returns to the selected app.
- In List, Up/Down scrolls the apps without wrapping. Right enters the bottom-right controls, aligned with the clock above. Up/Down moves between Art Mode, All apps, Settings and Inputs. Left or Back returns to the selected app. The list fades at both ends as it scrolls.
- OK opens the selected item. Focus alone never launches an app.
- Icons-only apps and controls reveal their names when focused. App presentation and control presentation are independent.
- From a favourite, Down opens Inputs in Dock and Horizon. Left opens Inputs in List. Back returns to the same favourite.
- Back from a favourite opens a choice to stay or open Samsung Home.
- A panel keeps focus within its own controls. Back closes one panel at a time.
- Returning to the running launcher keeps the selected app or panel item. There is no auto-return timer. Held OK and Back keys act once until the key is released.

## Settings and appearance

Settings shows all 14 adjustments in two fixed groups beside a live preview. The upper rows control Home layout, text and focus. The lower rows control artwork, frame and idle behaviour. Up and Down skip unavailable rows. Their positions and saved values stay the same. Left and Right cycle the focused value and save the change once its assets are ready. With a pointer, click the chevrons beside the active value.

Up from Layout enters the header. Left and Right move between Apps on Home, Samsung and Back to Home. OK activates the focused button. Down returns to Layout. The remote’s Back key closes Settings from any row or header button and keeps completed changes.

The preview shows the selected favourite with its normal highlight. App display applies to List and Dock. App name sets the position in Horizon. Frame colour needs an inset. On a Photo background, setting a timer enables Idle brightness. Moving to the timer or brightness previews the idle picture immediately when a timer is set. The controls return in the preview when you move away.

OK on a row opens its full options or wallpaper gallery. The preview stays the same size and in the same place. Back returns to the same row, or to its controlling setting if that row became unavailable. Back cancels pending image and font changes. If a change fails, the existing value stays visible and OK retries it.

The full choice panels contain these settings.

| Group | Choices |
| --- | --- |
| Background | Photo, Light, Dark; Wallpaper and Rotation when Photo is active |
| Layout | List and Dock offer Text, Icons or Both for apps. Horizon places the app name below the selected icon by default. Above moves it above the line. The shared Home controls setting offers Text, Icons or Both. |
| Frame and idle | Off, Slim or Wide inset. Paper, Sand or Charcoal frame. Hide controls after 20 seconds, 1 minute or 5 minutes, or leave them visible. Set idle brightness to 55%, 70%, 85% or 100%. |
| Typography | Manrope, Allo Sharp, Allo Friendly, Geist and Newsreader. Optional private builds can add Neue Montreal, Mori and Pangram Sans. |
| Focus | Type, Glass or Solid. Soft, Frost or Clear tint material where available. |
| Apps on Home | Membership and arrangement editor |
| Samsung | Samsung Home, TV settings and Inputs |

Inside a full choice panel, Up/Down moves between rows. Left/Right moves between choices in a horizontal row. Moving focus does not save anything. Wallpaper has its own temporary photo preview, described below. OK applies the focused value. A checkmark identifies the applied value; the filled plate identifies remote focus. Applying the current value does not write again.

Material applies to a photographic Dock, or Glass focus on a photographic List. Inactive material choices remain visible with an explanation and are skipped during navigation. Their stored value is retained. Wallpaper and rotation are also inactive on flat backgrounds.

A font or photo change applies only after its resources are ready and storage succeeds. A load or storage failure keeps the previous appearance and checkmark, with a Try again action. Back cancels a pending change, leaves the group and keeps completed changes. Late load callbacks cannot apply a cancelled choice. There is no Save button. Reopening an option restores focus to its last choice if it is still available. Rotation opens from the Settings list or Background. Back returns to the row that opened it.

Allo Sharp and Allo Friendly use the same variable font and lighter weights. An existing Allo selection uses Sharp. The selected font applies to Home app names, the clock and Home controls, including Newsreader. Settings, All apps, the Home editor and status text retain Manrope. The preview shows the committed Home appearance and its clock continues to update. Pangram faces are available in Nathan's private build when the local files are present; their binaries are not included in the public source. An unavailable optional face is omitted. If the baseline font is slow or missing, Home remains usable with a local fallback and can recover when the font loads.

## Frame and idle

Inset and automatic hiding both default to Off. All layouts use the same inset and frame colour. Slim adds 48 logical pixels on all sides and Wide adds 84. The picture, cached glass and Home controls scale together. The opening crops a little from the top and bottom of the picture to keep its proportions. The colour stays saved when the frame is off.

On a Photo background, the idle timer fades out the clock, controls and shading. The wallpaper and frame stay in place and dim together under a black overlay. The standard default is 85%. Serif adds 5%, 10%, 20% and 35% and defaults to 20%. Enable Hide controls to use dimming. Choose 100% to keep the original brightness. These percentages control the image blend inside CleanFrame. They are independent of the TV’s backlight level. Timed wallpaper rotation continues. A direction, OK, Back or a click restores the same focus. The wake press and its repeats do not select or launch anything. Panels, pending launches, errors and hidden Home keep the timer inactive. Home returns with controls visible. Flat backgrounds retain the timer choice for later.

This effect runs inside CleanFrame. It leaves Samsung Art Mode, panel power and brightness settings alone.

## Streaming apps

The nine default apps keep their known native IDs. Other installed consumer apps can also be added to Home. Launching uses the public `tizen.application.launch` API with the app's native ID. Missing apps and denied launches produce a real error. No web player, placeholder success page or account credential is embedded.

## All apps

The panel reads `tizen.application.getAppsInfo` on entry and shows the filtered consumer apps alphabetically. Samsung's visibility flag alone also exposes system utilities, so EP packages, background services, ad players, account utilities, placeholders and duplicates are omitted. Known brands use bundled marks. Other apps use their local installed icon, with initials as a fallback.

The five-column grid scrolls with remote focus. OK launches an app; its On Home badge shows membership. Up from the first row reaches Apps on Home, which opens the editor. An API failure shows a retry and keeps saved Home choices. Browser previews report that installed-app discovery and launching require the TV.

## Apps on Home

Open the editor from Settings or All apps. On Home shows the current order on the left. Not on Home shows Recently removed first, followed by other installed apps and then Inputs on the right. Home holds one to nine apps or inputs.

- Reorder: OK on an app name picks it up. Up/Down moves it. OK places it and saves the order. Back puts an unplaced app back without saving that move.
- Remove: Right from an app name reaches Remove from Home. OK saves the removal and moves focus to the same app in Recently removed. The app stays installed.
- Add: OK on an app in Not on Home adds it and saves. A recently removed app returns to its previous position within the editing session; another app is added at the end. Focus follows the app to its Remove from Home control, so another OK can reverse the addition.
- Undo reverses a completed addition, removal or reorder from the current editing session. Done or Back closes the editor and keeps completed changes. Undo history ends when the editor closes.

Removing the last Home app or adding a tenth app is prevented. A failed storage write keeps the committed choices and order, with a retry message. Saved native app IDs and names survive a restart or a failed catalogue refresh.

## Art Mode and Samsung screens

Art Mode sends an application control to the installed `org.tizen.art-app`, with `mode=fullscreen` and `requester=mobile`. This aims to enter native Art Mode with its current artwork, without toggling power or changing the selected artwork.

This mode comes from [research on Samsung's Art app](https://github.com/TheFab21/ha-samsungtv-smart/blob/master/notes/QN55LS03FAFXZA/ART_MODE_DECOMPILED.md), on another Tizen 9 Frame model. It is an internal Samsung contract, not a documented public Art API. Its visible behaviour on this exact firmware must be confirmed on the TV.

Samsung Home explicitly launches the original `com.samsung.tv.csfs` app, independently of the new Home assignment. The earlier `com.samsung.tv.coba.newhome` component did not open Smart Hub visibly and is no longer the escape target. TV settings still uses `com.samsung.tv.coba.setting`. When Tizen reports a platform version below 6, it opens `org.tizen.menu` instead: on one 2020 Frame (Tizen 5.5) the original target started without becoming visible, while `org.tizen.menu` showed TV settings. An unreadable version keeps the original target. Exact on-device destinations are recorded in docs/tv-status.md; launch callbacks alone are not visual proof. There is no blind power-key fallback.

All calls have bounded response handling. A failure leaves CleanFrame usable. No simulated device success views remain. Browser validation cannot confirm the visible Samsung destination.

Installed-app discovery allows up to 20 seconds for large TV catalogues; launch controls retain an 8-second limit. Opening All apps or the editor refreshes the catalogue while retaining saved Home choices. No discovery polling runs during hidden startup.

## HDMI inputs

The Home Inputs control, the directional shortcut and Settings → Samsung → Inputs open the same HDMI chooser. The adapter reads the TV’s actual connected and disconnected source records, including sleeping devices that may be listed as disconnected. Only reported ports appear. Missing APIs, denied access and discovery failure produce an unavailable/error state rather than invented ports. The active source comes from the synchronous `tvwindow.getSource()` return value.

When discovery finishes, focus returns to the last available port or the first port. An empty result or error focuses Retry. Up/Down selects an input. OK requests that exact source. Right reaches the Device button. Back returns to the calling screen. Retry after a failed load rereads the available sources. A routing error remains an error, and a failed handoff leaves the launcher usable. Timed-out or cancelled requests cannot start a later routing or viewer action; a native request already sent to the TV may itself be uncancellable.

Selecting a source, opening Samsung’s viewer, seeing the expected HDMI picture and waking a CEC device are separate results. The portable implementation does not import firmware-specific viewer payloads or claim to wake a sleeping device. No input discovery or polling runs during hidden startup.

### Device types

The TV reports only each port's type and number; HDMI-CEC device names and names set in Samsung's Source menu are not available to the app. Device on an input row opens a list of device types for that port: HDMI (default), Apple TV, PlayStation, Xbox, Nintendo Switch, Games console, Cable box, Blu-ray player, Computer, Streaming stick and Soundbar. OK applies and saves the type immediately, with a tick on the current choice; Back returns to Inputs. A storage failure keeps the previous type and offers Try again.

The type sets the input's name and icon in Inputs, the Home editor and Home; the chooser keeps the port number beside a named input. A named pin such as Apple TV · HDMI 2 stays distinct from the app. Icon-only views and Horizon show the port on the icon. Types are saved by port in `devices` (for example `{"1": "playstation"}`), whether or not the input is on Home. Choosing HDMI removes the entry. Unknown types or ports in saved preferences are dropped. Apple TV and PlayStation use their brand marks; Xbox, Nintendo Switch and the other types use original generic outlines.

### Inputs on Home

Opening the Home editor also reads the same source records. Each reported HDMI port appears once under Inputs in Not on Home and can be added, removed, reordered and undone like an app. Discovery failure or a missing API lists no inputs. A pinned input is saved as `hdmi-N` with its port number in `appRecords`, so it stays on Home after a restart before discovery runs again; an `hdmi-N` Home entry without that record is dropped rather than invented. Input IDs contain no dot, so they never fall back to a native app ID.

OK on a Home input uses the same bounded selection as the chooser: it rediscovers sources, requests that exact port and then opens Samsung’s viewer. A port that is no longer reported, a routing failure or a viewer failure is shown as an error and leaves the launcher usable. A cancelled request shows nothing. All apps lists installed apps only.

## Preferences and wallpaper

The launcher stores appearance, Home order, recently removed apps, the last launched Home app, wallpaper and rotation locally. All three layouts share these preferences. Switching to Horizon preserves the List and Dock app display setting. The earlier Small label maps to Above. Left and Centre map to Below. The existing `cleanframe.home.v1` key is retained, with a fallback read from `cleanframe.shore.v1`. Legacy List maps to Dark + List + Type; Glass Dock and Glass Grid map to Photo + Dock + Glass. App order, wallpaper, rotation and the last Home app are preserved.

The gallery contains 34 bundled wallpapers. A retired or unknown wallpaper falls back to Misty coast. Other saved choices are preserved. Left/Right on the Wallpaper row changes the saved wallpaper after a brief pause for fast scrolling. OK opens the thumbnail gallery. You can also open it through Background → Wallpaper. Up/Down browses a vertical thumbnail list without wrapping; the right-hand Home preview shows the candidate while the surrounding Settings backdrop stays on the applied photo. OK applies the focused photo and stays in Wallpaper. The tick marks the applied photo and preview status distinguishes unsaved browsing. Back restores the latest applied photo, cancels pending loading and returns to the Wallpaper row that opened the gallery. Photo and material assets change as one complete bundle; a failed load restores the applied preview and offers retry. Preview loading waits briefly for remote focus to settle. OK during loading queues application for that photo; another browse move or Back cancels it. Browsing never saves, and repeated OK on the applied photo does not write again.

In Serif, Museums · 5 min (default) and Museums · 15 min request new works from The Met or Cleveland Museum of Art. Horizon, List, Dock and the Settings preview share the artwork. Before the first museum download, four bundled modern artworks can rotate offline. Once a live work is visible on TV, it stays up if the next download fails. CleanFrame retries after 15 seconds. The first upgrade moves the previous museum interval and 85% brightness to the new defaults once. The museum deadline is saved across restarts. When overdue, the next change runs once on returning to visible Photo Home. Use the circular arrow after Inputs to advance immediately. Fixed stops the cycle and shows the underlying bundled wallpaper. Full-screen details are cropped to fill the display. The initial favourites are YouTube, Netflix, Disney+, Prime Video, Plex, Spotify and Apple TV. These are preview shortcuts and do not confirm installation on any device.

Rotation offers Fixed, Each time Home opens, Every 5 minutes, Every 15 minutes and Every hour. Each time Home opens advances once when the launcher loads; a return to the already-running launcher does not advance it. Timed rotation counts only visible Photo Home time in all layouts. Panels, flat backgrounds and time spent in other apps pause the cycle. Changing the photo or rotation mode starts a new interval.

Launcher wallpaper is separate from native Art Mode. Runtime photos, materials and available fonts are local assets; they do not require the Mac or a network download.

## Sources

- [Samsung Application API](https://developer.samsung.com/smarttv/develop/api-references/tizen-web-device-api-references/application-api.html): installed-app discovery and application control.
- [Samsung application termination guide](https://developer.samsung.com/smarttv/develop/guides/fundamentals/terminating-applications.html): exiting is not treated as a deterministic Samsung Home route.

The native Home operation and startup configuration from 19 October remain separate from this app update. Home from Netflix was confirmed for that configuration; power-on after Netflix remains provisional. Streaming apps retain their own Back navigation. Netflix did not exit on repeated Back in the observed test, so there was no app-exit destination to verify. No global Back interception or key-filter hook was installed. See [TV status](tv-status.md) for device evidence; this behaviour specification is not an installation or visual-verification record for 0.6.0.

## Clock and rendering

All three layouts show the TV's local time in 12-hour format, without AM/PM or seconds. It updates at the minute boundary and on return to the launcher. No date or clock panel is shown.

Photographic materials and blurred panel backgrounds are generated before packaging and stay aligned with the full-screen image. Photo colour and contrast metadata are also prepared offline. Navigation does not sample image pixels, run an optics engine or apply live backdrop blur. Flat backgrounds use matching light or dark panel colours. Focus feedback uses transforms and opacity; reduced motion removes animated scaling and movement while retaining opacity feedback.

Hidden prelaunch can install a fully loaded wallpaper bundle without waiting for an animation frame. A valid loaded image remains usable if detached-image decoding rejects. A failed startup bundle retries when the launcher becomes visible; an active wallpaper preview keeps its candidate. Font recovery clears fallback measurements and cached markup. This readiness fallback uses a completed load and nonzero image dimensions; it does not prove a TV has painted the image, and an accepted bundle is not automatically decoded again on return. These paths have browser regression coverage; physical cold-boot behaviour still needs owner observation.

In the Serif gallery the clock stacks two-digit hours over minutes. A twelve-spoke mark and AM/PM sit above six rows of ten dots. Each completed minute fills one dot. The grid clears on the hour. The controls stay visible. Up focuses them and Down or Back returns to the selected favourite. The artwork credit stays white and the clock and minute graphics share the artwork-specific ink.

The Serif wallpaper catalogue contains artwork only. Saved generic wallpapers migrate to the first bundled artwork. The gallery utility focus uses a vermilion dotted outline. Idle hides the clock and controls while retaining the museum, artist and artwork credit in a small white label at the bottom left.

Serif offers museum intervals of 1, 2, 3, 5 and 15 minutes and includes 25% idle brightness. Idle removes the dark gradient and shows a compact white museum label above the dimming overlay.

Serif artwork fits within the display without cropping. Inset colour fills the unused area, including when Inset is Off. Match type follows the existing typography palette and Vermilion provides a fixed red option. The TV continues to use the bundled typography palette for live works.

Serif adds a Lighting row to the Frame and idle group with Off, Soft, Gallery (default) and Dramatic. Lighting is an idle-only gallery treatment: in the clock view the artwork stays flat and clean, and when the screen rests (clock and controls hidden) the piece becomes a lit, physically-mounted artwork. A multiply layer drops the surround into shadow while screen layers brighten the picture under a soft top light, so the artwork's own pixels change rather than a tint sitting on top. The artwork is the bottom layer and the mat sits on top of it, so the mount casts no shadow onto the mat; instead a recess shadow falls inside the opening onto the photo — deepest under the top lip — and the mat surface is gently shaded away from the light, so the picture reads as recessed behind a real cut mount. The preset sets the spotlight strength. A separate Light tone row sets the colour — Neutral (clean white, default), Warm (tungsten) or Cool (daylight) — available only while Lighting is on. The idle-brightness setting still controls how dark the resting screen gets; the spotlight sits under that dim, so it keeps its relative contrast at any brightness. The light layers sit above the artwork but below the labels, so the resting credit stays crisp, and the whole mount fades in and out with the other idle overlays. Off keeps the flat artwork even at rest. The effect is pure CSS compositing (multiply and screen blends over gradients and directional shadows) with no pixel sampling, so nothing reads the photo and nothing runs on the live animation path. Each preset and tone is its own literal rule, so every step repaints reliably on the TV. The mount depth needs an Inset frame to show its mat; Lighting needs a Photo background, and both rows are disabled on flat backgrounds.

The modern-art feed mixes three museum collections, expands artist and movement searches, and samples Met search results without a fixed six-work preference. The browser preview also retains 200 recent work IDs. A failed request keeps that history and the current artwork. Chicago contributes post-1900 public-domain paintings, drawings, prints and textiles, with the existing metadata content filter.

The Serif browser preview shares the TV preloaded-artwork queue. Next waits for a new museum image while keeping the current work visible; repeated presses do not cycle bundled fallback slots or cancel the pending image. Failed preview requests retry after 15 seconds. The preview server releases its fetch cooldown after a successful work so the next work can preload immediately.
