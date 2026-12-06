"use client";

import {
  startTransition,
  useActionState,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { ExternalLink, LocateFixed, Plus, X } from "lucide-react";

import {
  createCafe,
  locateCafe,
  type CreateCafeState,
} from "@/app/admin/actions";
import { LocationPicker, type LatLng } from "@/components/admin/location-picker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { isGoogleMapsUrl } from "@/lib/cafe-links";
import { CAFE_CATEGORIES } from "@/lib/categories";
import { MELBOURNE_SUBURBS } from "@/lib/suburbs";
import { cn } from "@/lib/utils";

export function NewCafeForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [googleMapsUrl, setGoogleMapsUrl] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [isLocating, setIsLocating] = useState(false);
  const [locateMessage, setLocateMessage] = useState<string | null>(null);
  const [locateFailed, setLocateFailed] = useState(false);
  const [influencerRowIds, setInfluencerRowIds] = useState([0]);
  const nextRowId = useRef(1);

  const [state, formAction, isPending] = useActionState(
    async (prevState: CreateCafeState, formData: FormData) => {
      const result = await createCafe(prevState, formData);
      if (result.status === "success") {
        formRef.current?.reset();
        setGoogleMapsUrl("");
        setLatitude("");
        setLongitude("");
        setLocateMessage(null);
        setLocateFailed(false);
        setInfluencerRowIds([nextRowId.current++]);
      }
      return result;
    },
    { status: "idle" },
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    // Dispatch manually instead of <form action> so React doesn't clear the
    // fields when the server returns a validation error.
    startTransition(() => formAction(formData));
  };

  const addInfluencerRow = () => {
    const id = nextRowId.current++;
    setInfluencerRowIds((ids) => [...ids, id]);
  };

  const trimmedMapsUrl = googleMapsUrl.trim();

  const position = useMemo(() => {
    const lat = Number(latitude);
    const lng = Number(longitude);
    return latitude && longitude && Number.isFinite(lat) && Number.isFinite(lng)
      ? { lat, lng }
      : null;
  }, [latitude, longitude]);

  const setPosition = ({ lat, lng }: LatLng) => {
    setLatitude(lat.toFixed(6));
    setLongitude(lng.toFixed(6));
  };

  const findLocation = async () => {
    if (!formRef.current) return;
    const data = new FormData(formRef.current);
    setIsLocating(true);
    setLocateMessage(null);
    setLocateFailed(false);
    const result = await locateCafe({
      googleMapsUrl: String(data.get("google_maps_url") ?? ""),
      name: String(data.get("name") ?? ""),
      address: String(data.get("address") ?? ""),
      suburb: String(data.get("suburb") ?? ""),
    });
    setIsLocating(false);
    if (result.status === "found") {
      setPosition({ lat: result.latitude, lng: result.longitude });
      setLocateMessage(
        {
          "google-link": "Found from the Google Maps link.",
          address: "Found from the address. Check the pin is on the cafe.",
          name: "Found by the cafe's name. Check the pin is on the cafe.",
        }[result.source],
      );
    } else {
      setLocateMessage(result.message);
      setLocateFailed(true);
    }
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="name" label="Name" required>
          <Input
            id="name"
            name="name"
            required
            placeholder="Patricia Coffee Brewers"
          />
        </Field>
        <Field id="suburb" label="Suburb" required>
          <Input
            id="suburb"
            name="suburb"
            required
            list="suburb-options"
            autoComplete="off"
            placeholder="Start typing, e.g. Fitzroy"
          />
          <datalist id="suburb-options">
            {MELBOURNE_SUBURBS.map((suburb) => (
              <option key={suburb} value={suburb} />
            ))}
          </datalist>
        </Field>
      </div>

      <Field
        id="address"
        label="Street address"
        required
        hint="Street only. The suburb above is appended automatically."
      >
        <Input
          id="address"
          name="address"
          required
          placeholder="Cnr Little Bourke St & Little William St"
        />
      </Field>

      <Field
        id="google_maps_url"
        label="Google Maps link"
        required
        hint="In Google Maps, open the cafe → Share → Copy link, then paste it here."
      >
        <div className="flex gap-2">
          <Input
            id="google_maps_url"
            name="google_maps_url"
            type="url"
            required
            value={googleMapsUrl}
            onChange={(event) => setGoogleMapsUrl(event.target.value)}
            onBlur={() => {
              if (!position && isGoogleMapsUrl(trimmedMapsUrl)) {
                void findLocation();
              }
            }}
            placeholder="https://maps.app.goo.gl/..."
          />
          <a
            href={isGoogleMapsUrl(trimmedMapsUrl) ? trimmedMapsUrl : undefined}
            target="_blank"
            rel="noopener noreferrer"
            aria-disabled={!isGoogleMapsUrl(trimmedMapsUrl)}
            className="inline-flex shrink-0 items-center gap-1 px-2 text-sm font-medium underline-offset-4 hover:underline aria-disabled:pointer-events-none aria-disabled:opacity-40"
          >
            Test
            <ExternalLink className="size-3.5" />
          </a>
        </div>
      </Field>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-medium">
            Location<span className="text-destructive">*</span>
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isLocating}
            onClick={() => void findLocation()}
          >
            <LocateFixed data-icon="inline-start" />
            {isLocating ? "Finding…" : "Find location"}
          </Button>
        </div>
        <p
          role="status"
          className={cn(
            "text-xs",
            locateFailed && !position
              ? "font-medium text-amber-700 dark:text-amber-400"
              : "text-muted-foreground",
          )}
        >
          {locateMessage ??
            "Found from the Google Maps link, or else the address or name. Click the map or drag the pin to adjust."}
        </p>
        <div className="h-64">
          <LocationPicker position={position} onChange={setPosition} />
        </div>
        {/* Inputs stay in the DOM (and in the submitted form) while closed. */}
        <details className="text-sm">
          <summary className="cursor-pointer text-muted-foreground hover:text-foreground">
            Edit coordinates manually
          </summary>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <Input
              name="latitude"
              aria-label="Latitude"
              inputMode="decimal"
              value={latitude}
              onChange={(event) => setLatitude(event.target.value)}
              placeholder="Latitude, e.g. -37.813900"
            />
            <Input
              name="longitude"
              aria-label="Longitude"
              inputMode="decimal"
              value={longitude}
              onChange={(event) => setLongitude(event.target.value)}
              placeholder="Longitude, e.g. 144.956600"
            />
          </div>
        </details>
      </div>

      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-medium">Known for</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {CAFE_CATEGORIES.map(({ id, label, icon: Icon }) => (
            <label
              key={id}
              className="flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors select-none hover:bg-muted/50 has-checked:border-primary has-checked:bg-primary/5 has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
            >
              <input
                type="checkbox"
                name="categories"
                value={id}
                className="size-4 accent-primary"
              />
              <Icon className="size-4 text-muted-foreground" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="website_url" label="Website">
          <Input
            id="website_url"
            name="website_url"
            type="url"
            placeholder="https://"
          />
        </Field>
        <Field id="instagram" label="Instagram" hint="Handle or profile URL.">
          <Input
            id="instagram"
            name="instagram"
            placeholder="@patriciacoffeebrewers"
          />
        </Field>
      </div>

      <Field id="tags" label="Tags" hint="Comma separated.">
        <Input id="tags" name="tags" placeholder="specialty, espresso, brunch" />
      </Field>

      <Field id="description" label="Description">
        <Textarea id="description" name="description" rows={3} />
      </Field>

      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-medium">Influencer links</legend>
        {influencerRowIds.map((rowId) => (
          <div key={rowId} className="flex gap-2">
            <Input
              name="influencer_name"
              aria-label="Influencer name"
              placeholder="@melbournefoodie"
              className="w-40 shrink-0"
            />
            <Input
              name="influencer_url"
              type="url"
              aria-label="Post URL"
              placeholder="https://www.instagram.com/reel/..."
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Remove link"
              disabled={influencerRowIds.length === 1}
              onClick={() =>
                setInfluencerRowIds((ids) => ids.filter((id) => id !== rowId))
              }
            >
              <X />
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addInfluencerRow}
        >
          <Plus data-icon="inline-start" />
          Add link
        </Button>
      </fieldset>

      <Field
        id="slug"
        label="Slug"
        hint="Optional. Defaults to name + suburb, e.g. patricia-coffee-brewers-melbourne."
      >
        <Input id="slug" name="slug" />
      </Field>

      <div className="flex items-center gap-4">
        <Button type="submit" size="lg" disabled={isPending}>
          {isPending ? "Saving…" : "Add cafe"}
        </Button>
        {state.status !== "idle" && (
          <p
            role="status"
            className={cn(
              "text-sm",
              state.status === "error"
                ? "text-destructive"
                : "text-emerald-700 dark:text-emerald-400",
            )}
          >
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}

function Field({
  id,
  label,
  hint,
  required,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>
        {label}
        {required && <span className="-ml-1.5 text-destructive">*</span>}
      </Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
