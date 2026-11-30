"use client";

import { useEffect, useRef, useState } from "react";
import NextLink from "next/link";
import { useScrollLock } from "@base-ui/utils/useScrollLock";
import {
  CircleHelp,
  Ellipsis,
  ExternalLink,
  House,
  LayoutGrid,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
  type LucideIcon,
} from "lucide-react";
import { Panel, PanelClose, PanelContent, PanelDescription, PanelTitle, PanelTrigger } from "@/components/site/panel";
import { useMedia } from "@/lib/device";
import styles from "./frames-demo.module.css";
import { cn } from "@/lib/utils";

export type Design =
  | "top"
  | "bottom"
  | "infoStrip"
  | "cabinet"
  | "monitor"
  | "handheld"
  | "window"
  | "sea"
  | "mat"
  | "liquid"
  | "darkDock"
  | "smoked";
type Mode = "card" | "page" | "fullscreen";

// The designs that sit on a busy ground and use the glass surface recipe
const GLASS: Design[] = ["sea", "mat", "liquid", "smoked"];

const HINT = "Click the game to add a ball";

// A stand-in artifact: balls bouncing in a canvas. It draws a score in the top-right and a hint in the bottom-left, the corners a bar is most likely to cover, and obeys the host's pause and mute commands.
// It owns every touch on its canvas, the way a touch game should: touch-action: none, and each touchend cancelled, which is what stops iOS zooming on a double tap (the page's own touch-action doesn't reach into a sandboxed frame). Taps still add balls, on pointerdown
const GAME = `<!doctype html><meta charset="utf-8"><style>html,body{margin:0;height:100%;overflow:hidden;background:#0b1020}canvas{display:block;width:100%;height:100%;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}</style><canvas id="c"></canvas><script>
var c=document.getElementById("c"),x=c.getContext("2d"),w,h,paused=false,muted=false,score=0;
c.addEventListener("touchend",function(e){e.preventDefault()},{passive:false});
function size(){w=c.width=innerWidth;h=c.height=innerHeight}size();addEventListener("resize",size);
function ball(px,py,v){return{x:px,y:py,vx:(Math.random()-.5)*v,vy:(Math.random()-.5)*v,r:8+Math.random()*14,hue:Math.random()*360}}
var balls=[];for(var i=0;i<24;i++)balls.push(ball(Math.random()*w,Math.random()*h,4));
addEventListener("pointerdown",function(e){balls.push(ball(e.clientX,e.clientY,6));score+=10});
addEventListener("message",function(e){var d=e.data;if(!d||d.type!=="jaygriff:artifact-command")return;
if(d.action==="pause")paused=true;if(d.action==="resume")paused=false;if(d.action==="mute")muted=true;if(d.action==="unmute")muted=false});
function frame(){x.fillStyle="#0b1020";x.fillRect(0,0,w,h);
for(var i=0;i<balls.length;i++){var b=balls[i];
if(!paused){b.x+=b.vx;b.y+=b.vy;if(b.x<b.r||b.x>w-b.r)b.vx*=-1;if(b.y<b.r||b.y>h-b.r)b.vy*=-1}
x.beginPath();x.arc(b.x,b.y,b.r,0,7);x.fillStyle="hsl("+b.hue+" 80% 60%)";x.fill()}
x.fillStyle="rgba(255,255,255,.75)";x.font="14px system-ui";x.textAlign="left";
x.fillText("${HINT}"+(paused?"  |  paused":"")+(muted?"  |  muted":""),16,h-16);
x.textAlign="right";x.fillText("SCORE "+String(score).padStart(4,"0"),w-16,28);
requestAnimationFrame(frame)}frame()
</script>`;

type Action = { key: string; label: string; icon: LucideIcon; onClick: () => void };
type LinkAction = { key: string; label: string; icon: LucideIcon; href: string };

/** One control: an icon, with its words beside it when labelled, or round like a key on a console. */
function ActionButton({ action, labelled, round }: { action: Action; labelled?: boolean; round?: boolean }) {
  return (
    <button
      type="button"
      className={styles.button}
      data-labelled={labelled ? "" : undefined}
      data-round={round ? "" : undefined}
      aria-label={action.label}
      title={action.label}
      onClick={action.onClick}
    >
      <action.icon aria-hidden="true" />
      {labelled && <span>{action.label}</span>}
    </button>
  );
}

/** A control that goes to another page. */
function LinkButton({ link, labelled }: { link: LinkAction; labelled?: boolean }) {
  return (
    <NextLink
      href={link.href}
      className={styles.button}
      data-labelled={labelled ? "" : undefined}
      aria-label={link.label}
      title={link.label}
    >
      <link.icon aria-hidden="true" />
      {labelled && <span>{link.label}</span>}
    </NextLink>
  );
}

/** An ellipsis that opens a card of information about the artifact, as opposed to controls for it: on hover, on keyboard focus, or on a tap. */
function InfoFlyout({
  title,
  description,
  links,
  onHelp,
  direction,
  round,
}: {
  title: string;
  description: string;
  links: LinkAction[];
  onHelp: () => void;
  direction: "down" | "up";
  round?: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div
      className={styles.info}
      data-direction={direction}
      data-open={open ? "" : undefined}
      onPointerLeave={(event) => event.pointerType === "mouse" && setOpen(false)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        type="button"
        className={styles.button}
        data-round={round ? "" : undefined}
        aria-label="About this artifact"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <Ellipsis aria-hidden="true" />
      </button>
      <div className={styles.flyout}>
        <div className={styles.flyoutCard}>
          <strong>{title}</strong>
          <p>{description}</p>
          <button type="button" className={styles.flyoutItem} onClick={onHelp}>
            <CircleHelp aria-hidden="true" />
            How to play
          </button>
          {links.map((link) => (
            <NextLink key={link.key} href={link.href} className={styles.flyoutItem}>
              <link.icon aria-hidden="true" />
              {link.label}
            </NextLink>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * The same information as InfoFlyout, chosen by device: with a mouse, the card that opens on hover; on a touch screen,
 * which can't hover, the ellipsis opens a Panel instead (a drawer on a phone, a modal on a tablet).
 */
function DeviceInfo({
  title,
  description,
  links,
  onHelp,
}: {
  title: string;
  description: string;
  links: LinkAction[];
  onHelp: () => void;
}) {
  const touch = useMedia("touch");
  const [open, setOpen] = useState(false);
  if (!touch) return <InfoFlyout title={title} description={description} links={links} onHelp={onHelp} direction="up" />;
  return (
    <Panel open={open} onOpenChange={setOpen}>
      <PanelTrigger className={styles.button} aria-label="About this artifact">
        <Ellipsis aria-hidden="true" />
      </PanelTrigger>
      <PanelContent>
        <div className={styles.panelHeader}>
          <PanelTitle className={styles.panelTitle}>{title}</PanelTitle>
          <PanelClose className={styles.panelClose} aria-label="Close">
            <X aria-hidden="true" />
          </PanelClose>
        </div>
        <PanelDescription className={styles.panelText}>{description}</PanelDescription>
        <div className={styles.panelItems}>
          <button
            type="button"
            className={styles.panelItem}
            onClick={() => {
              setOpen(false);
              onHelp();
            }}
          >
            <CircleHelp aria-hidden="true" />
            How to play
          </button>
          {links.map((link) => (
            <NextLink key={link.key} href={link.href} className={styles.panelItem}>
              <link.icon aria-hidden="true" />
              {link.label}
            </NextLink>
          ))}
        </div>
      </PanelContent>
    </Panel>
  );
}

/** Drifting colour behind a glass frame: glass only reads against something busy. */
function Blobs() {
  return (
    <>
      <span className={cn(styles.blob, styles.blobA)} aria-hidden="true" />
      <span className={cn(styles.blob, styles.blobB)} aria-hidden="true" />
      <span className={cn(styles.blob, styles.blobC)} aria-hidden="true" />
    </>
  );
}

/** One way of showing the stand-in game, in one of the three places an artifact appears: a card in a feed, on its own page, or fullscreen. */
function Presentation({
  design,
  mode,
  light,
  title,
  description,
  plain,
  onFullscreen,
  onMinimize,
}: {
  design: Design;
  mode: Mode;
  light?: boolean;
  title: string;
  description: string;
  plain?: boolean;
  onFullscreen?: () => void;
  onMinimize?: () => void;
}) {
  // The game's iframe, kept in state rather than a ref: the buttons that message it are built during render, and a ref read there is flagged even though only their clicks use it
  const [frame, setFrame] = useState<HTMLIFrameElement | null>(null);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [run, setRun] = useState(0);

  const send = (action: string) => frame?.contentWindow?.postMessage({ type: "jaygriff:artifact-command", action }, "*");

  const pauseMute: Action[] = plain
    ? []
    : [
        {
          key: "pause",
          label: paused ? "Play" : "Pause",
          icon: paused ? Play : Pause,
          onClick: () => {
            send(paused ? "resume" : "pause");
            setPaused(!paused);
          },
        },
        {
          key: "mute",
          label: muted ? "Unmute" : "Mute",
          icon: muted ? VolumeX : Volume2,
          onClick: () => {
            send(muted ? "unmute" : "mute");
            setMuted(!muted);
          },
        },
      ];
  const restartAction: Action = {
    key: "restart",
    label: "Restart",
    icon: RotateCcw,
    onClick: () => {
      setRun(run + 1);
      setPaused(false);
      setMuted(false);
    },
  };
  const helpAction: Action = { key: "help", label: "How to play", icon: CircleHelp, onClick: () => setHelpOpen(!helpOpen) };
  const fullscreenAction: Action = mode === "fullscreen"
    ? { key: "fullscreen", label: "Minimize", icon: Minimize2, onClick: () => onMinimize?.() }
    : { key: "fullscreen", label: "Fullscreen", icon: Maximize2, onClick: () => onFullscreen?.() };
  // What acts on the artifact, and everything a bar shows
  const controlActions = [...pauseMute, restartAction, fullscreenAction];
  const allActions = [...pauseMute, restartAction, helpAction, fullscreenAction];
  const links: LinkAction[] = [
    { key: "about", label: "About", icon: ExternalLink, href: "/artifacts" },
    { key: "more", label: "More artifacts", icon: LayoutGrid, href: "/artifacts" },
  ];
  // What tells about the artifact, for the ellipsis card
  const infoLinks: LinkAction[] = [...links, { key: "home", label: "Homepage", icon: House, href: "/" }];

  const controlButtons = (round?: boolean) =>
    controlActions.map((action) => <ActionButton key={action.key} action={action} round={round} />);
  const allButtons = (labelled?: boolean) => (
    <>
      {allActions.map((action) => (
        <ActionButton key={action.key} action={action} labelled={labelled} />
      ))}
      {links.map((link) => (
        <LinkButton key={link.key} link={link} labelled={labelled} />
      ))}
    </>
  );
  const info = (direction: "down" | "up", round?: boolean) => (
    <InfoFlyout
      title={title}
      description={description}
      links={infoLinks}
      onHelp={() => setHelpOpen(!helpOpen)}
      direction={direction}
      round={round}
    />
  );

  const screen = (
    <div className={styles.screen}>
      <iframe key={run} ref={setFrame} srcDoc={GAME} title={title} sandbox="allow-scripts" className={styles.frame} />
      {helpOpen && (
        <div className={styles.help}>
          <strong>How to play</strong>
          <p>{HINT}. Pause and sound only apply to artifacts that report them.</p>
          <button type="button" className={styles.helpClose} aria-label="Close help" onClick={() => setHelpOpen(false)}>
            <X aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );

  // In a feed's card, the picture and a fullscreen button, and nothing else
  if (mode === "card") {
    return (
      <div className={styles.card}>
        {screen}
        <button
          type="button"
          className={styles.cardFullscreen}
          aria-label={`Open ${title} fullscreen`}
          onClick={onFullscreen}
        >
          <Maximize2 aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <div className={styles.root} data-mode={mode}>
      <div
        className={styles.design}
        data-design={design}
        data-glass={GLASS.includes(design) ? "" : undefined}
        data-light={light ? "" : undefined}
      >
        {design === "top" && (
          <>
            <div className={styles.bar} data-edge="top">
              <span className={styles.title}>{title}</span>
              <span className={styles.hint}>{HINT}</span>
              <div className={styles.actions}>{allButtons()}</div>
            </div>
            {screen}
          </>
        )}

        {design === "bottom" && (
          <>
            {screen}
            <div className={styles.bar} data-edge="bottom">
              <span className={styles.hint}>{HINT}</span>
              <div className={styles.actions}>{allButtons()}</div>
            </div>
          </>
        )}

        {design === "infoStrip" && (
          <>
            <div className={styles.bar} data-edge="top">
              <span className={styles.title}>{title}</span>
              <div className={styles.actions}>
                {controlButtons()}
                {info("down")}
              </div>
            </div>
            {screen}
          </>
        )}

        {design === "cabinet" && (
          <>
            <div className={styles.marquee}>{title}</div>
            <div className={styles.cabinetBody}>
              <div className={styles.rail} aria-hidden="true" />
              {screen}
              <div className={styles.rail} aria-hidden="true" />
            </div>
            <div className={styles.deck}>
              <span className={styles.deckHint}>{HINT}</span>
              <div className={styles.deckActions}>{allButtons(true)}</div>
            </div>
          </>
        )}

        {design === "monitor" && (
          <>
            <div className={styles.monitorScreen}>{screen}</div>
            <div className={styles.monitorChin}>
              <span className={styles.led} aria-hidden="true" />
              <span className={styles.brand}>{title}</span>
              <div className={styles.actions}>
                {controlButtons()}
                {info("up")}
              </div>
            </div>
          </>
        )}

        {design === "handheld" && (
          <div className={styles.handheldBody}>
            <div className={styles.pad}>
              {[...pauseMute, restartAction].map((action) => (
                <ActionButton key={action.key} action={action} round />
              ))}
            </div>
            {screen}
            <div className={styles.pad}>
              <ActionButton action={helpAction} round />
              <ActionButton action={fullscreenAction} round />
              {info("up", true)}
            </div>
          </div>
        )}

        {design === "sea" && (
          <>
            {!light && (
              <div className={cn(styles.glass, styles.glassBar)}>
                <span className={styles.title}>{title}</span>
                <span className={styles.hint}>{HINT}</span>
                <div className={styles.actions}>{info("down")}</div>
              </div>
            )}
            {screen}
            <div className={cn(styles.glass, styles.glassBar)}>
              {light && <span className={styles.title}>{title}</span>}
              <div className={styles.actions}>
                {controlButtons()}
                {light && info("up")}
              </div>
            </div>
          </>
        )}

        {design === "mat" && (
          <>
            <Blobs />
            <div className={cn(styles.glass, styles.mat)}>
              {!light && (
                <div className={styles.matRow}>
                  <span className={styles.title}>{title}</span>
                  <span className={styles.hint}>{HINT}</span>
                  <div className={styles.actions}>{info("down")}</div>
                </div>
              )}
              {screen}
              <div className={styles.matRow}>
                {light && <span className={styles.title}>{title}</span>}
                <div className={styles.actions}>
                  {controlButtons()}
                  {light && info("up")}
                </div>
              </div>
            </div>
          </>
        )}

        {design === "liquid" && (
          <>
            <Blobs />
            {!light && (
              <div className={styles.liquidTop}>
                <span className={cn(styles.liquid, styles.chip)}>{title}</span>
                <span className={cn(styles.liquid, styles.chip, styles.chipHint)}>{HINT}</span>
              </div>
            )}
            {screen}
            <div className={cn(styles.liquid, styles.dock)}>
              {controlButtons()}
              <span className={styles.divider} aria-hidden="true" />
              {info("up")}
            </div>
          </>
        )}

        {design === "darkDock" && (
          <>
            {screen}
            {/* the one bar: a dock centred under the game, as wide as what's on it. On a phone the name is left to the ellipsis's drawer */}
            <div className={styles.darkDock}>
              <span className={cn(styles.title, styles.dockName)}>{title}</span>
              <span className={cn(styles.divider, styles.dockName)} aria-hidden="true" />
              {controlButtons()}
              <span className={styles.divider} aria-hidden="true" />
              <DeviceInfo title={title} description={description} links={infoLinks} onHelp={() => setHelpOpen(!helpOpen)} />
            </div>
          </>
        )}

        {design === "smoked" && (
          <>
            <span className={styles.ember} aria-hidden="true" />
            {!light && (
              <div className={cn(styles.glass, styles.glassBar)}>
                <span className={styles.title}>{title}</span>
                <div className={styles.actions}>{info("down")}</div>
              </div>
            )}
            <div className={styles.smokedBody}>
              <div className={cn(styles.glass, styles.glassRail)} aria-hidden="true" />
              {screen}
              <div className={cn(styles.glass, styles.glassRail)} aria-hidden="true" />
            </div>
            <div className={cn(styles.glass, styles.glassBar)}>
              {light ? <span className={styles.title}>{title}</span> : <span className={styles.hint}>{HINT}</span>}
              <div className={styles.actions}>
                {controlButtons()}
                {light && info("up")}
              </div>
            </div>
          </>
        )}

        {design === "window" && (
          <>
            <div className={styles.titlebar}>
              <div className={styles.lights}>
                <button
                  type="button"
                  className={styles.light}
                  data-color="red"
                  aria-label={restartAction.label}
                  title={restartAction.label}
                  onClick={restartAction.onClick}
                >
                  <RotateCcw aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className={styles.light}
                  data-color="yellow"
                  aria-label={(plain ? helpAction : pauseMute[0]).label}
                  title={(plain ? helpAction : pauseMute[0]).label}
                  onClick={(plain ? helpAction : pauseMute[0]).onClick}
                >
                  {plain ? <CircleHelp aria-hidden="true" /> : paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
                </button>
                <button
                  type="button"
                  className={styles.light}
                  data-color="green"
                  aria-label={fullscreenAction.label}
                  title={fullscreenAction.label}
                  onClick={fullscreenAction.onClick}
                >
                  <fullscreenAction.icon aria-hidden="true" />
                </button>
              </div>
              <span className={styles.windowTitle}>{title}</span>
              <div className={styles.actions}>
                {plain ? null : pauseMute.map((action) => <ActionButton key={action.key} action={action} />)}
                {info("down")}
              </div>
            </div>
            {screen}
            <div className={styles.statusbar}>
              <span className={styles.hint}>{HINT}</span>
              <div className={styles.actions}>
                <ActionButton action={helpAction} />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

const FRAMES: Design[] = ["cabinet", "monitor", "handheld", "window", ...GLASS];

/** One design in the three places an artifact appears: a small card, its own page (a full frame, or a light version of it), and fullscreen. */
export function FramesDemo({
  design,
  title = "Bouncing balls",
  description = "A stand-in game: balls bounce around, and each click adds another.",
  plain = false,
}: {
  design: Design;
  title?: string;
  description?: string;
  /** An artifact that doesn't report pause or sound, so only the host's own actions apply. */
  plain?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const [light, setLight] = useState(false);
  const layer = useRef<HTMLDivElement>(null);
  const isFrame = FRAMES.includes(design);

  // The page behind a fullscreen demo doesn't scroll: Base UI's lock, as the real artifact uses, since overflow on <html> alone doesn't stop a touch scroll on iOS
  useScrollLock(expanded);

  // Escape minimizes it, unless it's closing the info card
  useEffect(() => {
    if (!expanded) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || layer.current?.querySelector('[aria-expanded="true"]')) return;
      setExpanded(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [expanded]);

  const shared = { design, title, description, plain };

  return (
    <div className={styles.demo}>
      <div>
        <div className={styles.label}>In a card</div>
        <Presentation {...shared} mode="card" onFullscreen={() => setExpanded(true)} />
      </div>
      <div>
        <div className={styles.label}>
          On its own page
          {isFrame && (
            <span className={styles.toggle}>
              <button type="button" className={styles.toggleButton} aria-pressed={!light} onClick={() => setLight(false)}>
                Full frame
              </button>
              <button type="button" className={styles.toggleButton} aria-pressed={light} onClick={() => setLight(true)}>
                Light frame
              </button>
            </span>
          )}
        </div>
        <Presentation {...shared} mode="page" light={light} onFullscreen={() => setExpanded(true)} />
      </div>
      {expanded && (
        <div ref={layer} className={styles.layer}>
          <Presentation {...shared} mode="fullscreen" onMinimize={() => setExpanded(false)} />
        </div>
      )}
    </div>
  );
}
