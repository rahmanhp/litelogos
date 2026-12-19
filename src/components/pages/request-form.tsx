"use client";

import { ArrowRightUpStrokeIcon } from "@liteds/icons-react";
import { Button } from "@liteds/react/button";
import { Checkbox } from "@liteds/react/checkbox";
import { Field, FieldControl, FieldLabel, FieldMessage } from "@liteds/react/field";
import { Input } from "@liteds/react/input";
import { Label } from "@liteds/react/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@liteds/react/select";
import { Textarea } from "@liteds/react/textarea";
import { type FormEvent, useId, useState, useSyncExternalStore } from "react";
import { en } from "@/content/en";
import { CATEGORIES, TYPES, TYPE_LABEL, type LogoType } from "@/lib/logos";
import { SITE } from "@/lib/site";

const copy = en.request;

/**
 * The Request a logo form on Lite Feedback, prefilled with the request. Query keys are the form's field ids
 * (`brand`, `website`, `guidelines`, `notes`); empty fields are left out so GitHub keeps their placeholders.
 */
export function requestUrl(fields: { name: string; website: string; category: string; variants: string; guidelines: string; notes: string }) {
  const params = new URLSearchParams({ title: copy.issueTitle(fields.name), brand: fields.name });
  if (fields.website) params.set("website", fields.website);
  if (fields.guidelines) params.set("guidelines", fields.guidelines);
  params.set("notes", copy.issueNotes(fields));
  return `${SITE.feedback.logoRequest}&${params.toString()}`;
}

/**
 * Request a logo (Figma Request a logo form). There is no backend: submitting opens a prefilled GitHub issue on Lite
 * Feedback in a new tab. `?name=` (from the browser's empty search) fills in the brand name.
 */
const noSubscribe = () => () => {};
const readPrefill = () => (new URLSearchParams(window.location.search).get("name") ?? "").slice(0, 80);

export function RequestForm() {
  // The prefilled name is read after hydration (the page is static), then the field is the user's.
  const prefill = useSyncExternalStore(noSubscribe, readPrefill, () => "");
  const [edited, setName] = useState<string | null>(null);
  const name = edited ?? prefill;
  const [website, setWebsite] = useState("");
  const [category, setCategory] = useState("");
  const [variants, setVariants] = useState<LogoType[]>(["icon", "wordmark"]);
  const [guidelines, setGuidelines] = useState("");
  const [notes, setNotes] = useState("");
  const [invalid, setInvalid] = useState(false);
  const variantsId = useId();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) {
      setInvalid(true);
      document.getElementById("request-name")?.focus();
      return;
    }
    const url = requestUrl({
      name: name.trim(),
      website: website.trim(),
      category,
      variants: variants.map((type) => TYPE_LABEL[type]).join(", "),
      guidelines: guidelines.trim(),
      notes: notes.trim(),
    });
    window.open(url, "_blank", "noopener");
  }

  return (
    <form onSubmit={submit} noValidate className="mt-6 flex flex-col gap-5 rounded-xl border border-line bg-surface p-5 md:p-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="request-name" invalid={invalid}>
          <FieldLabel required>{copy.name}</FieldLabel>
          <FieldControl>
            <Input
              required
              autoComplete="off"
              value={name}
              placeholder={copy.namePlaceholder}
              onChange={(event) => {
                setName(event.target.value);
                if (event.target.value.trim()) setInvalid(false);
              }}
              onBlur={() => setInvalid(!name.trim())}
            />
          </FieldControl>
          {invalid && <FieldMessage>{copy.required}</FieldMessage>}
        </Field>
        <Field id="request-category">
          <FieldLabel>{copy.category}</FieldLabel>
          <Select value={category} onValueChange={setCategory}>
            <FieldControl>
              <SelectTrigger>
                <SelectValue placeholder={copy.categoryPlaceholder} />
              </SelectTrigger>
            </FieldControl>
            <SelectContent>
              {CATEGORIES.map((item) => (
                <SelectItem key={item.name} value={item.name}>
                  {item.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </div>
      <Field id="request-website">
        <FieldLabel>{copy.website}</FieldLabel>
        <FieldControl>
          <Input type="url" inputMode="url" autoComplete="url" value={website} placeholder={copy.websitePlaceholder} onChange={(event) => setWebsite(event.target.value)} />
        </FieldControl>
        <FieldMessage>{copy.websiteHint}</FieldMessage>
      </Field>
      <fieldset className="flex flex-col gap-2">
        <legend id={variantsId} className="mb-1.5 text-small font-medium text-fg">
          {copy.variants}
        </legend>
        <div className="flex flex-wrap gap-5">
          {TYPES.map((type) => (
            <div key={type} className="flex items-center gap-2">
              <Checkbox
                id={`request-${type}`}
                checked={variants.includes(type)}
                onCheckedChange={(checked) =>
                  setVariants((current) => (checked ? TYPES.filter((t) => t === type || current.includes(t)) : current.filter((t) => t !== type)))
                }
              />
              <Label htmlFor={`request-${type}`} className="font-normal">
                {TYPE_LABEL[type]}
              </Label>
            </div>
          ))}
        </div>
      </fieldset>
      <Field id="request-guidelines">
        <FieldLabel hint={copy.optional}>{copy.guidelines}</FieldLabel>
        <FieldControl>
          <Input type="url" inputMode="url" value={guidelines} placeholder={copy.guidelinesPlaceholder} onChange={(event) => setGuidelines(event.target.value)} />
        </FieldControl>
      </Field>
      <Field id="request-notes">
        <FieldLabel hint={copy.optional}>{copy.notes}</FieldLabel>
        <FieldControl>
          <Textarea rows={3} value={notes} placeholder={copy.notesPlaceholder} onChange={(event) => setNotes(event.target.value)} />
        </FieldControl>
      </Field>
      <div className="flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-small text-fg-muted">{copy.submitHint}</p>
        <Button type="submit" className="shrink-0">
          {copy.submit}
          <ArrowRightUpStrokeIcon aria-hidden="true" />
          <span className="sr-only"> {en.newTab}</span>
        </Button>
      </div>
    </form>
  );
}
