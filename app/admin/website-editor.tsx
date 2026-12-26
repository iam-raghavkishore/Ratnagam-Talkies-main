"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { fetchAdminPreview, postAdminForm } from "./admin-client";
import { brandAssets } from "../../lib/brand-assets";
import { sectionSchemas, type CustomContent, type ProfileLink, type StudioContent } from "../../lib/studio-content";

type Section = "studio" | "services";
type EditorProps = {
  section: Section;
  initialContent: CustomContent;
  busy: boolean;
  setBusy: (busy: boolean) => void;
  onSaved: (content: CustomContent) => void;
};

function replaceItem<T>(items: T[], index: number, patch: Partial<T>): T[] {
  return items.map((item, position) => position === index ? { ...item, ...patch } : item);
}

function ListRow({ title, onRemove, children }: { title: string; onRemove?: () => void; children: ReactNode }) {
  return <div className="settings-row">
    <div className="settings-row-head"><h3>{title}</h3>{onRemove && <button className="button danger" type="button" aria-label={`Remove ${title}`} onClick={onRemove}>Remove</button>}</div>
    {children}
  </div>;
}

export default function WebsiteEditor({ section, initialContent, busy, setBusy, onSaved }: EditorProps) {
  const [studio, setStudio] = useState(initialContent.studio);
  const [teamKeys, setTeamKeys] = useState(initialContent.studio.team.map((_, index) => String(index)));
  const [services, setServices] = useState(initialContent.services);
  const [serviceKeys, setServiceKeys] = useState(initialContent.services.map((_, index) => String(index)));
  const [fileRevision, setFileRevision] = useState(0);
  const [fetchingLink, setFetchingLink] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; error?: boolean } | null>(null);

  function removeService(index: number) {
    setServices(current => current.filter((_, position) => position !== index));
    setServiceKeys(current => current.filter((_, position) => position !== index));
  }

  function addService() {
    setServices(current => [{ title: "", description: "", items: [], itemLinks: [], cover: "", workLink: "", workTitle: "", workDescription: "" }, ...current]);
    setServiceKeys(current => [crypto.randomUUID(), ...current]);
  }

  function addServiceItemLink(serviceIndex: number) {
    const service = services[serviceIndex];
    const itemLinks = [...(service.itemLinks ?? []), { text: "", url: "", title: "", description: "", image: "" }];
    setServices(current => replaceItem(current, serviceIndex, { itemLinks }));
  }

  function updateServiceItemLink(serviceIndex: number, linkIndex: number, patch: Partial<ProfileLink>) {
    const service = services[serviceIndex];
    const itemLinks = replaceItem(service.itemLinks ?? [], linkIndex, patch);
    setServices(current => replaceItem(current, serviceIndex, { itemLinks }));
  }

  function removeServiceItemLink(serviceIndex: number, linkIndex: number) {
    const service = services[serviceIndex];
    const itemLinks = (service.itemLinks ?? []).filter((_, position) => position !== linkIndex);
    setServices(current => replaceItem(current, serviceIndex, { itemLinks }));
  }

  function updateStudio(patch: Partial<StudioContent>) {
    setStudio(current => ({ ...current, ...patch }));
  }

  function addTeamMember() {
    updateStudio({ team: [...studio.team, { name: "", role: "", url: "", bio: "", credentials: "", workLink: "", photo: "", links: [] }] });
    setTeamKeys(current => [...current, crypto.randomUUID()]);
  }

  function removeTeamMember(index: number) {
    updateStudio({ team: studio.team.filter((_, position) => index !== position) });
    setTeamKeys(current => current.filter((_, position) => index !== position));
  }

  function updatePersonLink(personIndex: number, linkIndex: number, patch: Partial<ProfileLink>) {
    const person = studio.team[personIndex];
    const links = replaceItem(person.links ?? [], linkIndex, patch);
    updateStudio({ team: replaceItem(studio.team, personIndex, { links }) });
  }

  function addPersonLink(personIndex: number) {
    const person = studio.team[personIndex];
    const links = [...(person.links ?? []), { text: "", url: "", title: "", description: "", image: "" }];
    updateStudio({ team: replaceItem(studio.team, personIndex, { links }) });
  }

  function removePersonLink(personIndex: number, linkIndex: number) {
    const person = studio.team[personIndex];
    const links = (person.links ?? []).filter((_, position) => position !== linkIndex);
    updateStudio({ team: replaceItem(studio.team, personIndex, { links }) });
  }

  async function fetchLinkPreview(personIndex: number, linkIndex: number, url: string) {
    const key = `${personIndex}-${linkIndex}`;
    setFetchingLink(key);
    setFeedback(null);
    try {
      const result = await fetchAdminPreview(url);
      const existing = studio.team[personIndex]?.links?.[linkIndex];
      updatePersonLink(personIndex, linkIndex, {
        title: result.title || existing?.title || "",
        description: result.description || existing?.description || "",
        image: result.image || existing?.image || "",
      });
      setFeedback({ text: "Link preview details fetched. Review and click Save Profiles to publish." });
    } catch (error) {
      setFeedback({ text: error instanceof Error ? error.message : "Could not fetch page preview.", error: true });
    } finally {
      setFetchingLink(null);
    }
  }

  async function fetchServicePreview(serviceIndex: number, url: string) {
    const key = `service-${serviceIndex}`;
    setFetchingLink(key);
    setFeedback(null);
    try {
      const result = await fetchAdminPreview(url);
      const existing = services[serviceIndex];
      setServices(current => replaceItem(current, serviceIndex, {
        workTitle: result.title || existing?.workTitle || "",
        workDescription: result.description || existing?.workDescription || "",
      }));
      setFeedback({ text: "Work preview details fetched. Click Save Services to publish." });
    } catch (error) {
      setFeedback({ text: error instanceof Error ? error.message : "Could not fetch page preview.", error: true });
    } finally {
      setFetchingLink(null);
    }
  }

  async function fetchServiceItemPreview(serviceIndex: number, linkIndex: number, url: string) {
    const key = `service-${serviceIndex}-item-${linkIndex}`;
    setFetchingLink(key);
    setFeedback(null);
    try {
      const result = await fetchAdminPreview(url);
      const existing = services[serviceIndex]?.itemLinks?.[linkIndex];
      updateServiceItemLink(serviceIndex, linkIndex, {
        title: result.title || existing?.title || "",
        description: result.description || existing?.description || "",
        image: result.image || existing?.image || "",
      });
      setFeedback({ text: "Item link preview fetched. Click Save Services to publish." });
    } catch (error) {
      setFeedback({ text: error instanceof Error ? error.message : "Could not fetch page preview.", error: true });
    } finally {
      setFetchingLink(null);
    }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanedServices = services.map(service => ({ ...service, items: service.items.map(item => item.trim()).filter(Boolean) }));
    if (section === "services") {
      for (const service of cleanedServices) {
        if (service.items.length > 15) {
          setFeedback({ text: `“${service.title || "Service"}” can have at most 15 highlights.`, error: true });
          return;
        }
        if (service.items.some(item => item.length > 100)) {
          setFeedback({ text: `Each highlight in “${service.title || "Service"}” must be 100 characters or fewer.`, error: true });
          return;
        }
      }
    }
    const data = {
      studio,
      services: cleanedServices,
    };
    const form = new FormData(event.currentTarget);
    form.set("action", "content");
    form.set("section", section);
    form.set("value", JSON.stringify(data[section]));
    setBusy(true);
    setFeedback(null);
    try {
      const result = await postAdminForm<{ error?: string; content?: unknown }>(form, "Could not save this section.");
      const saved = sectionSchemas[section].parse(result.content);
      const next = { ...initialContent, [section]: saved };
      onSaved(next);
      setStudio(next.studio);
      setServices(next.services);
      setFileRevision(revision => revision + 1);
      setFeedback({ text: section === "services" ? "Services updated." : "Author profiles updated." });
    } catch (error) {
      setFeedback({ text: error instanceof Error ? error.message : "Could not save this section.", error: true });
    } finally {
      setBusy(false);
    }
  }

  const title = section === "studio" ? "Agam Anand & Jatin Baranwal" : "Edit Services";

  return <section className="admin-panel website-editor">
    <div className="admin-section-header"><h2>{title}</h2>{section === "studio" && <a className="text-link" href="/author" target="_blank" rel="noreferrer">View Author Page</a>}</div>
    {section === "services" && <p className="settings-help">Add a service name, description, work link, and image. Use the optional highlights for related offerings.</p>}
    {feedback && <p className={`admin-feedback ${feedback.error ? "form-error" : ""}`} role={feedback.error ? "alert" : "status"}>{feedback.text}</p>}
    <form className="admin-form" onSubmit={save}>
      <fieldset disabled={busy}>
        {section === "studio" && <>
          {studio.team.map((person, index) => <ListRow key={teamKeys[index]} title={person.name || "Team member"} onRemove={() => removeTeamMember(index)}>
            <div className="form-pair">
              <label>Name <input value={person.name} required maxLength={80} onChange={event => updateStudio({ team: replaceItem(studio.team, index, { name: event.target.value }) })} /></label>
              <label>Role <input value={person.role} required maxLength={80} onChange={event => updateStudio({ team: replaceItem(studio.team, index, { role: event.target.value }) })} /></label>
            </div>
            <div className="form-pair">
              <label>Profile link <input type="url" value={person.url} maxLength={1000} onChange={event => updateStudio({ team: replaceItem(studio.team, index, { url: event.target.value }) })} /></label>
              <label>Personal work link <input type="url" value={person.workLink} maxLength={1000} onChange={event => updateStudio({ team: replaceItem(studio.team, index, { workLink: event.target.value }) })} /></label>
            </div>
            <label>Biography <textarea rows={5} value={person.bio} maxLength={2500} onChange={event => updateStudio({ team: replaceItem(studio.team, index, { bio: event.target.value }) })} /></label>
            <label>Professional credentials <textarea rows={2} value={person.credentials} maxLength={800} onChange={event => updateStudio({ team: replaceItem(studio.team, index, { credentials: event.target.value }) })} /></label>
            <div className="form-pair">
              <label>Profile image <select value={person.photo} onChange={event => updateStudio({ team: replaceItem(studio.team, index, { photo: event.target.value }) })}>
                <option value="">Default / No custom image</option>
                {person.photo.startsWith("/media/cover/") && <option value={person.photo}>Keep current upload</option>}
                {brandAssets.map(asset => <option key={asset.src} value={asset.src}>{asset.name}</option>)}
              </select></label>
              <label>Or upload profile picture <span className="field-help">JPG, PNG, or WebP, up to 5 MB</span><input key={fileRevision} type="file" name={`profilePhoto_${index}`} accept="image/jpeg,image/png,image/webp" /></label>
            </div>
            {person.photo && <img className="admin-cover-thumb" src={person.photo} alt={`${person.name || "Team member"} profile`} width="120" />}
            <div className="profile-links-editor">
              <div className="admin-section-header">
                <div>
                  <h4>Hyperlinked words &amp; hover previews</h4>
                  <p className="field-help">Match a word or phrase from Name, Biography, or Credentials (or add a standalone link). Hovering shows a preview card.</p>
                </div>
                <button className="button outline" type="button" disabled={(person.links?.length ?? 0) >= 12} onClick={() => addPersonLink(index)}>Add Hyperlink</button>
              </div>
              {(person.links ?? []).map((link, linkIndex) => {
                const isFetching = fetchingLink === `${index}-${linkIndex}`;
                return <div className="profile-link-row" key={linkIndex}>
                  <div className="profile-link-row-head">
                    <strong>{link.text || `Hyperlink ${linkIndex + 1}`}</strong>
                    <button className="button danger" type="button" onClick={() => removePersonLink(index, linkIndex)}>Remove</button>
                  </div>
                  <div className="form-pair">
                    <label>Word or text to link <input value={link.text} required maxLength={80} placeholder="e.g. Ratnagam Talkies" onChange={event => updatePersonLink(index, linkIndex, { text: event.target.value })} /></label>
                    <label>Destination URL
                      <div className="url-fetch-row">
                        <input type="url" value={link.url} required maxLength={1000} placeholder="https://" onChange={event => updatePersonLink(index, linkIndex, { url: event.target.value })} />
                        <button className="button outline" type="button" disabled={!link.url || isFetching} onClick={() => fetchLinkPreview(index, linkIndex, link.url)}>{isFetching ? "Fetching…" : "Fetch Preview"}</button>
                      </div>
                    </label>
                  </div>
                  <div className="form-pair">
                    <label>Preview title <input value={link.title} maxLength={120} placeholder="Page or brand title" onChange={event => updatePersonLink(index, linkIndex, { title: event.target.value })} /></label>
                    <label>Preview image / logo URL <input value={link.image} maxLength={1000} placeholder="https://... or choose brand artwork" onChange={event => updatePersonLink(index, linkIndex, { image: event.target.value })} /></label>
                  </div>
                  <div className="form-pair">
                    <label>Preview description <textarea rows={2} value={link.description} maxLength={320} placeholder="Short description shown in the hover popup" onChange={event => updatePersonLink(index, linkIndex, { description: event.target.value })} /></label>
                    <label>Or use brand artwork <select value={brandAssets.some(asset => asset.src === link.image) ? link.image : ""} onChange={event => { if (event.target.value) updatePersonLink(index, linkIndex, { image: event.target.value }); }}>
                      <option value="">Use image URL above</option>
                      {brandAssets.map(asset => <option key={asset.src} value={asset.src}>{asset.name}</option>)}
                    </select></label>
                  </div>
                </div>;
              })}
            </div>
          </ListRow>)}
          <button className="button outline" type="button" disabled={studio.team.length >= 8} onClick={addTeamMember}>Add Team Member</button>
          <details className="studio-extra">
            <summary>Homepage and contact settings</summary>
            <div>
              <label>Homepage introduction <textarea rows={2} value={studio.heroDescription} required maxLength={250} onChange={event => updateStudio({ heroDescription: event.target.value })} /></label>
              <label>About the studio <textarea rows={5} value={studio.about} required maxLength={2000} onChange={event => updateStudio({ about: event.target.value })} /></label>
              <div className="form-pair">
                <label>Studio email <input type="email" value={studio.email} required maxLength={150} onChange={event => updateStudio({ email: event.target.value })} /></label>
                <label>Instagram link <input type="url" value={studio.instagram} maxLength={1000} onChange={event => updateStudio({ instagram: event.target.value })} /></label>
              </div>
              <label className="settings-checkbox"><input type="checkbox" checked={studio.showJournal} onChange={event => updateStudio({ showJournal: event.target.checked })} /> Show Blog in the website menu</label>
            </div>
          </details>
        </>}
        {section === "services" && <>
          <div className="settings-actions">
            <button className="button outline" type="button" disabled={services.length >= 12} onClick={addService}>Add Service</button>
            <button className="button solid" type="submit">{busy ? "Saving…" : "Save Services"}</button>
          </div>
          {services.map((service, index) => <ListRow key={serviceKeys[index]} title={service.title || "New service"} onRemove={() => removeService(index)}>
            <label>Service name <input value={service.title} required maxLength={80} onChange={event => setServices(current => replaceItem(current, index, { title: event.target.value }))} /></label>
            <label>Description <textarea rows={2} value={service.description} required maxLength={320} onChange={event => setServices(current => replaceItem(current, index, { description: event.target.value }))} /></label>
            <label>Work link
              <div className="url-fetch-row">
                <input type="url" value={service.workLink} maxLength={1000} placeholder="https://" onChange={event => setServices(current => replaceItem(current, index, { workLink: event.target.value }))} />
                <button className="button outline" type="button" disabled={!service.workLink || fetchingLink === `service-${index}`} onClick={() => fetchServicePreview(index, service.workLink)}>{fetchingLink === `service-${index}` ? "Fetching…" : "Fetch Preview"}</button>
              </div>
            </label>
            <div className="form-pair">
              <label>Work preview title <input value={service.workTitle} maxLength={120} placeholder="Shown in hover popup" onChange={event => setServices(current => replaceItem(current, index, { workTitle: event.target.value }))} /></label>
              <label>Work preview description <input value={service.workDescription} maxLength={320} placeholder="Short description in hover popup" onChange={event => setServices(current => replaceItem(current, index, { workDescription: event.target.value }))} /></label>
            </div>
            <label>Highlights <span className="field-help">Optional, one per line (up to 15 items, 100 characters each)</span><textarea rows={3} value={service.items.join("\n")} maxLength={1515} onChange={event => setServices(current => replaceItem(current, index, { items: event.target.value.split("\n") }))} /></label>
            <div className="profile-links-editor">
              <div className="admin-section-header">
                <div>
                  <h4>Linked items &amp; hover previews</h4>
                  <p className="field-help">Add clickable item pills (such as books or featured links) with hover preview cards.</p>
                </div>
                <button className="button outline" type="button" disabled={(service.itemLinks?.length ?? 0) >= 15} onClick={() => addServiceItemLink(index)}>Add Item Link</button>
              </div>
              {(service.itemLinks ?? []).map((itemLink, linkIndex) => {
                const isFetching = fetchingLink === `service-${index}-item-${linkIndex}`;
                return <div className="profile-link-row" key={linkIndex}>
                  <div className="profile-link-row-head">
                    <strong>{itemLink.text || `Item link ${linkIndex + 1}`}</strong>
                    <button className="button danger" type="button" onClick={() => removeServiceItemLink(index, linkIndex)}>Remove</button>
                  </div>
                  <div className="form-pair">
                    <label>Label <input value={itemLink.text} required maxLength={80} placeholder="e.g. A Non-Entity (Amazon)" onChange={event => updateServiceItemLink(index, linkIndex, { text: event.target.value })} /></label>
                    <label>Destination URL
                      <div className="url-fetch-row">
                        <input type="url" value={itemLink.url} required maxLength={1000} placeholder="https://" onChange={event => updateServiceItemLink(index, linkIndex, { url: event.target.value })} />
                        <button className="button outline" type="button" disabled={!itemLink.url || isFetching} onClick={() => fetchServiceItemPreview(index, linkIndex, itemLink.url)}>{isFetching ? "Fetching…" : "Fetch Preview"}</button>
                      </div>
                    </label>
                  </div>
                  <div className="form-pair">
                    <label>Preview title <input value={itemLink.title} maxLength={120} placeholder="Shown in hover popup" onChange={event => updateServiceItemLink(index, linkIndex, { title: event.target.value })} /></label>
                    <label>Preview image URL <input value={itemLink.image} maxLength={1000} placeholder="https://..." onChange={event => updateServiceItemLink(index, linkIndex, { image: event.target.value })} /></label>
                  </div>
                  <label>Preview description <textarea rows={2} value={itemLink.description} maxLength={320} placeholder="Short description shown in hover popup" onChange={event => updateServiceItemLink(index, linkIndex, { description: event.target.value })} /></label>
                </div>;
              })}
            </div>
            <div className="form-pair">
              <label>Use brand artwork <select value={service.cover} onChange={event => setServices(current => replaceItem(current, index, { cover: event.target.value }))}>
                <option value="">No image</option>
                {service.cover && !brandAssets.some(asset => asset.src === service.cover) && <option value={service.cover}>Keep current image</option>}
                {brandAssets.map(asset => <option key={asset.src} value={asset.src}>{asset.name}</option>)}
              </select></label>
              <label>Or upload an image <span className="field-help">JPG, PNG, or WebP, up to 5 MB</span><input key={fileRevision} type="file" name={`serviceCover_${index}`} accept="image/jpeg,image/png,image/webp" /></label>
            </div>
            {service.cover && <img className="admin-cover-thumb" src={service.cover} alt="Current service image" width="120" />}
          </ListRow>)}
        </>}
        <button type="submit" className="button solid">{busy ? "Saving…" : section === "services" ? "Save Services" : "Save Profiles"}</button>
      </fieldset>
    </form>
  </section>;
}
