"use client";

import { useMemo, useState } from "react";
import axios from "axios";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUp, Eye, Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader,
  AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import ServiceEditorDialog from "./ServiceEditorDialog";
import type { ServiceRecord } from "@/schemas/service.schema";

const QUERY_KEY = ["admin-services"] as const;

async function fetchServices(): Promise<ServiceRecord[]> {
  const { data } = await axios.get("/api/control-panel/services");
  return data.data ?? [];
}

async function saveContent(id: string, service: ServiceRecord) {
  const formData = new FormData();
  formData.append("content", JSON.stringify(service));
  const { data } = await axios.patch(`/api/control-panel/services/${id}`, formData);
  return data;
}

export default function ServicesAdmin() {
  const queryClient = useQueryClient();
  const { data: services = [], isLoading, error } = useQuery({ queryKey: QUERY_KEY, queryFn: fetchServices });
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [editing, setEditing] = useState<ServiceRecord | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [pageError, setPageError] = useState("");
  const [notice, setNotice] = useState("");

  const filtered = useMemo(() => services.filter((service) => {
    const matchesTitle = service.title.toLowerCase().includes(search.trim().toLowerCase());
    const matchesStatus = status === "ALL" || service.status === status;
    return matchesTitle && matchesStatus;
  }), [services, search, status]);

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => axios.delete(`/api/control-panel/services/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEY }),
    onError: (err) => setPageError(axios.isAxiosError(err) ? err.response?.data?.message || err.message : "Delete failed."),
  });

  const toggleMutation = useMutation({
    mutationFn: async (service: ServiceRecord) => saveContent(service._id, {
      ...service,
      status: service.status === "PUBLISHED" ? "UNPUBLISHED" : "PUBLISHED",
    }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEY }),
    onError: (err) => setPageError(axios.isAxiosError(err) ? err.response?.data?.message || err.message : "Status update failed."),
  });

  async function moveService(service: ServiceRecord, direction: -1 | 1) {
    const index = services.findIndex((item) => item._id === service._id);
    const target = index + direction;
    if (target < 0 || target >= services.length) return;
    const ordered = [...services];
    [ordered[index], ordered[target]] = [ordered[target], ordered[index]];
    try {
      setPageError("");
      await axios.post("/api/control-panel/services/reorder", { ids: ordered.map((item) => item._id) });
      await queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    } catch (err) {
      setPageError(axios.isAxiosError(err) ? err.response?.data?.message || err.message : "Could not reorder services.");
    }
  }

  function openCreate() {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(service: ServiceRecord) {
    setEditing(service);
    setDialogOpen(true);
  }

  const errorMessage = pageError || (error instanceof Error ? error.message : "");

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Services</h1>
          <p className="mt-1 text-sm text-slate-500">Manage service pages, content, publishing, and display order.</p>
        </div>
        <Button type="button" onClick={openCreate}><Plus className="mr-1 size-4" />Add Service</Button>
      </div>

      {errorMessage && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{errorMessage}</div>}
      {notice && <div role="status" className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">{notice}</div>}

      <Card className="space-y-4 p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-[1fr_200px]">
          <Input aria-label="Search services by title" placeholder="Search services by title..." value={search} onChange={(event) => setSearch(event.target.value)} />
          <select aria-label="Filter services by status" value={status} onChange={(event) => setStatus(event.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
            <option value="ALL">All statuses</option>
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Drafts</option>
            <option value="UNPUBLISHED">Unpublished</option>
          </select>
        </div>

        {isLoading ? <p className="py-8 text-center text-sm text-slate-500">Loading services…</p> : filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 px-5 py-12 text-center">
            <p className="font-semibold text-slate-800">{services.length ? "No matching services" : "No services yet"}</p>
            <p className="mt-1 text-sm text-slate-500">Create a service to build its public details page.</p>
            {!services.length && <Button className="mt-4" type="button" onClick={openCreate}><Plus className="mr-1 size-4" />Create first service</Button>}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead><tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500"><th className="px-3 py-3">Service</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Featured</th><th className="px-3 py-3">Order</th><th className="px-3 py-3 text-right">Actions</th></tr></thead>
              <tbody>
                {filtered.map((service) => {
                  const originalIndex = services.findIndex((entry) => entry._id === service._id);
                  const badgeClass = service.status === "PUBLISHED" ? "bg-green-100 text-green-800" : service.status === "DRAFT" ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-700";
                  return <tr key={service._id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/70">
                    <td className="px-3 py-3"><div className="flex min-w-0 items-center gap-3"><div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-slate-100">{service.image && <Image src={service.image} alt="" fill sizes="56px" className="object-cover" />}</div><div className="min-w-0"><p className="truncate font-semibold text-slate-800">{service.title}</p><p className="truncate text-xs text-slate-500">/services/{service.slug}</p></div></div></td>
                    <td className="px-3 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${badgeClass}`}>{service.status}</span></td>
                    <td className="px-3 py-3 text-slate-600">{service.featured ? "Yes" : "—"}</td>
                    <td className="px-3 py-3"><div className="flex items-center gap-1"><span className="w-8 text-center text-slate-600">{service.displayOrder}</span><Button type="button" variant="ghost" size="icon" className="size-8" aria-label={`Move ${service.title} up`} disabled={!originalIndex} onClick={() => moveService(service, -1)}><ArrowUp className="size-4" /></Button><Button type="button" variant="ghost" size="icon" className="size-8" aria-label={`Move ${service.title} down`} disabled={originalIndex === services.length - 1} onClick={() => moveService(service, 1)}><ArrowDown className="size-4" /></Button></div></td>
                    <td className="px-3 py-3"><div className="flex justify-end gap-1.5">
                      <Link href={`/services/${service.slug}?preview=1`} target="_blank" className="inline-flex size-9 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-100" aria-label={`Preview ${service.title}`}><Eye className="size-4" /></Link>
                      <Button type="button" variant="outline" size="sm" onClick={() => openEdit(service)}><Pencil className="mr-1 size-3.5" />Edit</Button>
                      <Button type="button" variant="outline" size="sm" disabled={toggleMutation.isPending} onClick={() => { setPageError(""); toggleMutation.mutate(service); }}><RefreshCw className="mr-1 size-3.5" />{service.status === "PUBLISHED" ? "Unpublish" : "Publish"}</Button>
                      <AlertDialog><AlertDialogTrigger render={<Button type="button" variant="destructive" size="icon" aria-label={`Delete ${service.title}`}><Trash2 className="size-4" /></Button>} /><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Delete service?</AlertDialogTitle><AlertDialogDescription>This permanently removes “{service.title}” and its uploaded service images.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction variant="destructive" onClick={() => { setPageError(""); deleteMutation.mutate(service._id); }}>Delete service</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
                    </div></td>
                  </tr>;
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {dialogOpen && (
        <ServiceEditorDialog
          key={editing?._id || "new-service"}
          open={dialogOpen}
          editing={editing}
          onOpenChange={setDialogOpen}
          onSaved={() => {
            setNotice("Service saved successfully.");
            setPageError("");
            return queryClient.invalidateQueries({ queryKey: QUERY_KEY });
          }}
        />
      )}
    </div>
  );
}
