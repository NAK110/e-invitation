'use client';

import { useId, useState, useSyncExternalStore, useTransition } from 'react';
import {
  Controller,
  useForm,
  useWatch,
  type FieldErrors,
} from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { submitResponse } from '@/app/actions';
import { Button } from '@/components/ui/button';
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/components/ui/combobox';
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/toast';
import { Confetti } from '@/components/invitation/confetti';
import {
  responseSchema,
  type ResponseData,
  type ResponseInput,
} from '@/lib/response-schema';

type GuestItem = { value: string; label: string };

type SavedResponse = { guestId: string; name: string; attending: boolean };

const STORAGE_KEY = 'invitation-response';
const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];
const SAVED_EVENT = 'invitation-response-saved';

// * localStorage is an external store: read it with useSyncExternalStore so the server render (no storage) and hydration agree.
function subscribeToSaved(onChange: () => void) {
  window.addEventListener('storage', onChange);
  window.addEventListener(SAVED_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(SAVED_EVENT, onChange);
  };
}

function useSavedResponse(): SavedResponse | null {
  const raw = useSyncExternalStore(
    subscribeToSaved,
    () => localStorage.getItem(STORAGE_KEY),
    () => null
  );
  return raw ? (JSON.parse(raw) as SavedResponse) : null;
}

function storeSavedResponse(response: SavedResponse) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(response));
  window.dispatchEvent(new Event(SAVED_EVENT));
}

type ResponseFormProps = {
  guests: { id: string; name: string }[];
  closed: boolean;
  closedMessage: string;
};

export function ResponseForm({
  guests,
  closed,
  closedMessage,
}: ResponseFormProps) {
  const saved = useSavedResponse();
  const [editing, setEditing] = useState(false);
  // * Only a reply sent in this visit celebrates. A reply loaded from storage on a later visit shows without motion.
  const [justSent, setJustSent] = useState(false);
  const reduceMotion = useReducedMotion();

  if (saved && !editing) {
    const celebrate = justSent && saved.attending;
    return (
      <motion.div
        className="relative flex flex-col items-center gap-2 text-center"
        initial={
          justSent
            ? { opacity: 0, scale: celebrate && !reduceMotion ? 0.94 : 1 }
            : false
        }
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: EASE_OUT }}
      >
        {celebrate && <Confetti />}
        <p className="font-display text-2xl">
          {saved.attending
            ? `See you there, ${saved.name}.`
            : `We'll miss you, ${saved.name}.`}
        </p>
        <p className="text-muted-foreground">
          Your response: {saved.attending ? 'attending' : 'not attending'}.
        </p>
        {!closed && (
          <Button
            type="button"
            variant="link"
            onClick={() => setEditing(true)}
            className="mt-4"
          >
            Change my response
          </Button>
        )}
      </motion.div>
    );
  }

  if (closed) {
    return <p className="text-center text-muted-foreground">{closedMessage}</p>;
  }

  return (
    <GuestForm
      guests={guests}
      onSaved={response => {
        storeSavedResponse(response);
        setJustSent(true);
        setEditing(false);
      }}
    />
  );
}

function GuestForm({
  guests,
  onSaved,
}: {
  guests: ResponseFormProps['guests'];
  onSaved: (response: SavedResponse) => void;
}) {
  const [walkIn, setWalkIn] = useState(false);
  const [pending, startTransition] = useTransition();
  const reduceMotion = useReducedMotion();
  const nameId = useId();
  const items: GuestItem[] = guests.map(guest => ({
    value: guest.id,
    label: guest.name,
  }));

  const {
    control,
    register,
    handleSubmit,
    setValue,
    setFocus,
    formState: { errors },
  } = useForm<ResponseInput, unknown, ResponseData>({
    resolver: zodResolver(responseSchema),
    // ! react-hook-form focuses invalid fields in registration order, and the radios register before the Controller-driven name field. onInvalid focuses in form order instead.
    shouldFocusError: false,
  });

  const attending = useWatch({ control, name: 'attending' });
  const nameError = errors.guestId?.message ?? errors.walkInName?.message;

  function onSubmit(data: ResponseData) {
    startTransition(async () => {
      const result = await submitResponse(data);
      if (!result.success) {
        // * timeout 0 keeps an error up until the guest dismisses it.
        toast.add({
          title: result.error,
          type: 'error',
          timeout: 0,
          priority: 'high',
        });
        return;
      }
      toast.add({ title: 'Response sent', type: 'success' });
      onSaved({
        guestId: result.guest.id,
        name: result.guest.name,
        attending: result.attending,
      });
    });
  }

  function onInvalid(invalid: FieldErrors<ResponseInput>) {
    const first = FIELD_ORDER.find(name => invalid[name]);
    if (first) setFocus(first);
  }

  function toggleWalkIn() {
    setWalkIn(current => !current);
    setValue('guestId', undefined);
    setValue('walkInName', undefined);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit, onInvalid)} noValidate>
      <FieldGroup>
        <Field data-invalid={nameError ? true : undefined}>
          <FieldLabel htmlFor={nameId}>Your name</FieldLabel>
          {/* * mode="wait" keeps the two inputs from showing together for a frame while they swap. */}
          <AnimatePresence initial={false} mode="wait">
            <motion.div
              key={walkIn ? 'typed' : 'listed'}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.12 }}
            >
              {walkIn ? (
                <Input
                  id={nameId}
                  autoComplete="name"
                  placeholder="For example: Sokha Meas"
                  aria-invalid={nameError ? true : undefined}
                  aria-describedby={nameError ? `${nameId}-error` : undefined}
                  {...register('walkInName')}
                />
              ) : (
                <Controller
                  control={control}
                  name="guestId"
                  render={({ field }) => (
                    <Combobox
                      items={items}
                      value={
                        items.find(item => item.value === field.value) ?? null
                      }
                      onValueChange={item =>
                        field.onChange((item as GuestItem | null)?.value)
                      }
                    >
                      <ComboboxInput
                        ref={field.ref}
                        id={nameId}
                        placeholder="For example: Sokha Meas"
                        triggerLabel="Show all names"
                        aria-invalid={nameError ? true : undefined}
                        aria-describedby={
                          nameError ? `${nameId}-error` : undefined
                        }
                      />
                      <ComboboxContent>
                        <ComboboxEmpty>
                          No name matches. Use &quot;My name isn&apos;t
                          listed&quot; below.
                        </ComboboxEmpty>
                        <ComboboxList>
                          {(item: GuestItem) => (
                            <ComboboxItem key={item.value} value={item}>
                              {item.label}
                            </ComboboxItem>
                          )}
                        </ComboboxList>
                      </ComboboxContent>
                    </Combobox>
                  )}
                />
              )}
            </motion.div>
          </AnimatePresence>
          <FieldError id={`${nameId}-error`}>{nameError}</FieldError>
          {/* * The wrapper takes the field's full width, so the link-styled button keeps its own width. */}
          <div>
            <Button
              type="button"
              variant="link"
              onClick={toggleWalkIn}
              className="h-auto px-0"
            >
              {walkIn ? 'Pick my name from the list' : "My name isn't listed"}
            </Button>
          </div>
        </Field>

        <Controller
          control={control}
          name="attending"
          render={({ field }) => (
            <FieldSet>
              <FieldLegend id={`${nameId}-attending`} variant="label">
                Can you come?
              </FieldLegend>
              <RadioGroup
                aria-labelledby={`${nameId}-attending`}
                aria-invalid={errors.attending ? true : undefined}
                aria-describedby={
                  errors.attending ? `${nameId}-attending-error` : undefined
                }
                value={field.value ?? null}
                onValueChange={value => field.onChange(value)}
                className="grid-cols-2"
              >
                {ANSWERS.map(([value, label], index) => (
                  <FieldLabel key={value} htmlFor={`${nameId}-${value}`}>
                    <Field
                      orientation="horizontal"
                      data-invalid={errors.attending ? true : undefined}
                    >
                      <RadioGroupItem
                        ref={index === 0 ? field.ref : undefined}
                        id={`${nameId}-${value}`}
                        value={value}
                        aria-invalid={errors.attending ? true : undefined}
                      />
                      <FieldContent>
                        <FieldTitle>{label}</FieldTitle>
                      </FieldContent>
                    </Field>
                  </FieldLabel>
                ))}
              </RadioGroup>
              <FieldError id={`${nameId}-attending-error`}>
                {errors.attending?.message}
              </FieldError>
            </FieldSet>
          )}
        />

        <AnimatePresence initial={false}>
          {attending === 'yes' && (
            // * The wrapper's negative margin cancels the group's gap while it is collapsed, and the inner padding restores it, so the fields below slide instead of jumping by the gap. Overflow turns visible once open so the input's focus ring isn't clipped.
            <motion.div
              key="dietary"
              className="-mt-7"
              initial={{ height: 0, opacity: 0, overflow: 'hidden' }}
              animate={{
                height: 'auto',
                opacity: 1,
                transitionEnd: { overflow: 'visible' },
              }}
              exit={{
                height: 0,
                opacity: 0,
                overflow: 'hidden',
                transition: { duration: reduceMotion ? 0 : 0.18 },
              }}
              transition={{
                height: { duration: reduceMotion ? 0 : 0.3, ease: EASE_OUT },
                opacity: { duration: 0.2 },
              }}
            >
              <div className="pt-7">
                <Field data-invalid={errors.dietaryNote ? true : undefined}>
                  <FieldLabel htmlFor={`${nameId}-diet`}>
                    Food allergies or restrictions
                    <span className="font-normal text-muted-foreground">
                      (optional)
                    </span>
                  </FieldLabel>
                  <Input
                    id={`${nameId}-diet`}
                    placeholder="For example: vegetarian, no peanuts"
                    aria-invalid={errors.dietaryNote ? true : undefined}
                    aria-describedby={
                      errors.dietaryNote ? `${nameId}-diet-error` : undefined
                    }
                    {...register('dietaryNote')}
                  />
                  <FieldError id={`${nameId}-diet-error`}>
                    {errors.dietaryNote?.message}
                  </FieldError>
                </Field>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <Field data-invalid={errors.wish ? true : undefined}>
          <FieldLabel htmlFor={`${nameId}-wish`}>
            A message for the host
            <span className="font-normal text-muted-foreground">
              (optional)
            </span>
          </FieldLabel>
          <Textarea
            id={`${nameId}-wish`}
            aria-invalid={errors.wish ? true : undefined}
            aria-describedby={
              errors.wish
                ? `${nameId}-wish-hint ${nameId}-wish-error`
                : `${nameId}-wish-hint`
            }
            {...register('wish')}
          />
          <FieldDescription id={`${nameId}-wish-hint`}>
            Only the host reads this.
          </FieldDescription>
          <FieldError id={`${nameId}-wish-error`}>
            {errors.wish?.message}
          </FieldError>
        </Field>

        <Button type="submit" size="lg" disabled={pending}>
          {pending && <Spinner data-icon="inline-start" />}
          {pending ? 'Sending…' : 'Send response'}
        </Button>
      </FieldGroup>
    </form>
  );
}

const ANSWERS = [
  ['yes', "Yes, I'll be there"],
  ['no', "Sorry, I can't"],
] as const;

const FIELD_ORDER = [
  'guestId',
  'walkInName',
  'attending',
  'dietaryNote',
  'wish',
] as const satisfies (keyof ResponseInput)[];
