"use client";

import { useEffect, useState } from "react";
import { H3, Muted } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import styles from "./search-previews.module.css";

type Meta = { title: string; description: string };

// Roughly where search results cut a title and a description off: by pixel width really, so these are guides
const TITLE_LIMIT = 60;
const DESCRIPTION_LIMIT = 155;

/** Cuts text past a length at the last whole word, with an ellipsis, as a search result does */
function cut(text: string, limit: number) {
  if (text.length <= limit) return text;
  const short = text.slice(0, limit);
  return `${short.slice(0, short.lastIndexOf(" ")).replace(/[\s,.:;!-]+$/, "")} ...`;
}

/** The inputs, and the same title and description shown in each place they'd appear */
export function SearchPreviews({
  url,
  initial,
  presets,
}: {
  url: string;
  initial: Meta;
  presets: (Meta & { name: string })[];
}) {
  const [meta, setMeta] = useState(initial);
  const host = new URL(url).host;

  // The card is drawn on the server, so it's asked for again only once typing stops for a moment, not on every key
  const [cardMeta, setCardMeta] = useState(initial);
  useEffect(() => {
    const timer = setTimeout(() => setCardMeta(meta), 400);
    return () => clearTimeout(timer);
  }, [meta]);
  const cardSrc = `/notes/search-previews/card?${new URLSearchParams(cardMeta)}`;

  return (
    <div className={styles.previews}>
      <div className={styles.form}>
        <div className={styles.presets}>
          {presets.map((preset) => (
            <Button key={preset.name} variant="outline" size="sm" onClick={() => setMeta(preset)}>
              {preset.name}
            </Button>
          ))}
        </div>
        <Field label="Title" value={meta.title} limit={TITLE_LIMIT}>
          <Input id="title" value={meta.title} onChange={(e) => setMeta({ ...meta, title: e.target.value })} />
        </Field>
        <Field label="Description" value={meta.description} limit={DESCRIPTION_LIMIT}>
          <Textarea
            id="description"
            rows={3}
            value={meta.description}
            onChange={(e) => setMeta({ ...meta, description: e.target.value })}
          />
        </Field>
      </div>

      <H3>Search result, desktop</H3>
      <div className={styles.searchPage}>
        <SearchResult meta={meta} url={url} host={host} />
      </div>

      <H3>Search result, phone</H3>
      <div className={styles.searchPage} data-phone>
        <SearchResult meta={meta} url={url} host={host} />
      </div>

      <H3>Link preview, large card</H3>
      <Muted>
        As most social apps and messengers show a link with an image: the picture is the homepage's share card, drawn
        with what's typed above.
      </Muted>
      <div className={styles.card}>
        {/* eslint-disable-next-line @next/next/no-img-element -- the share card as the server draws it, as a preview fetches it */}
        <img className={styles.cardImage} src={cardSrc} alt="" width={1200} height={630} />
        <div className={styles.cardText}>
          <span className={styles.cardHost}>{host}</span>
          <span className={styles.cardTitle}>{meta.title}</span>
          <span className={styles.cardDescription}>{meta.description}</span>
        </div>
      </div>

      <H3>Link preview, in a chat</H3>
      <Muted>As work chat apps unfurl a link: a coloured bar, the site, then the title and description.</Muted>
      <div className={styles.unfurl}>
        <span className={styles.unfurlSite}>Jay Griffin</span>
        <span className={styles.unfurlTitle}>{meta.title}</span>
        <span className={styles.unfurlDescription}>{meta.description}</span>
      </div>
    </div>
  );
}

/** A labelled input with its length, marked once it's past where results tend to cut it */
function Field({ label, value, limit, children }: { label: string; value: string; limit: number; children: React.ReactNode }) {
  return (
    <div className={styles.field}>
      <div className={styles.fieldHead}>
        <Label htmlFor={label.toLowerCase()}>{label}</Label>
        <span className={styles.count} data-over={value.length > limit || undefined}>
          {value.length} / ~{limit}
        </span>
      </div>
      {children}
    </div>
  );
}

/** One search result: the site's icon, name and address, its title as a link, and the description under it */
function SearchResult({ meta, url, host }: { meta: Meta; url: string; host: string }) {
  return (
    <div className={styles.result}>
      <div className={styles.site}>
        <span className={styles.favicon}>
          {/* eslint-disable-next-line @next/next/no-img-element -- the site's own favicon, tiny */}
          <img src="/favicon.ico" alt="" width={18} height={18} />
        </span>
        <span className={styles.siteText}>
          <span className={styles.siteName}>Jay Griffin</span>
          <span className={styles.siteUrl}>{url}</span>
        </span>
      </div>
      <span className={styles.resultTitle}>{cut(meta.title, TITLE_LIMIT)}</span>
      <span className={styles.resultDescription}>{cut(meta.description, DESCRIPTION_LIMIT)}</span>
    </div>
  );
}
