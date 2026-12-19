import { useSuspenseQuery } from "@tanstack/react-query"
import { createFileRoute } from "@tanstack/react-router"
import { Search, SearchX } from "lucide-react"
import { Suspense, useDeferredValue, useState } from "react"

import { ItemsService } from "@/client"
import { DataTable } from "@/components/Common/DataTable"
import AddItem from "@/components/Items/AddItem"
import { columns } from "@/components/Items/columns"
import PendingItems from "@/components/Pending/PendingItems"
import { Input } from "@/components/ui/input"
import { useDebounce } from "@/hooks/useDebounce"

const SEARCH_DEBOUNCE_MS = 300

function getItemsQueryOptions(search: string) {
  return {
    queryFn: async () =>
      (
        await ItemsService.readItems({
          query: { skip: 0, limit: 100, q: search || undefined },
        })
      ).data,
    queryKey: ["items", { search }],
  }
}

export const Route = createFileRoute("/_layout/items")({
  component: Items,
  head: () => ({
    meta: [
      {
        title: "Items - FastAPI Template",
      },
    ],
  }),
})

function ItemsTableContent({ search }: { search: string }) {
  const { data: items } = useSuspenseQuery(getItemsQueryOptions(search))

  if (items.data.length === 0 && !search) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-12">
        <div className="rounded-full bg-muted p-4 mb-4">
          <Search className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold">You don't have any items yet</h3>
        <p className="text-muted-foreground">Add a new item to get started</p>
      </div>
    )
  }

  const matchCount =
    items.count === 1 ? "1 item matches" : `${items.count} items match`

  return (
    <div className="flex flex-col gap-4">
      {search && (
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {matchCount}{" "}
          <span className="font-medium text-foreground">“{search}”</span>
          {items.count > items.data.length &&
            ` (showing the first ${items.data.length})`}
        </p>
      )}
      {items.data.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center py-12">
          <div className="rounded-full bg-muted p-4 mb-4">
            <SearchX className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold">No items match your search</h3>
          <p className="text-muted-foreground">Try a different search term</p>
        </div>
      ) : (
        <DataTable columns={columns} data={items.data} />
      )}
    </div>
  )
}

function ItemsTable({ search }: { search: string }) {
  return (
    <Suspense fallback={<PendingItems />}>
      <ItemsTableContent search={search} />
    </Suspense>
  )
}

function Items() {
  const [searchInput, setSearchInput] = useState("")
  const debouncedSearch = useDebounce(searchInput.trim(), SEARCH_DEBOUNCE_MS)
  // Keep showing the current results while the next search loads instead of
  // falling back to the skeleton on every keystroke.
  const search = useDeferredValue(debouncedSearch)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Items</h1>
          <p className="text-muted-foreground">Create and manage your items</p>
        </div>
        <AddItem />
      </div>
      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search items..."
          aria-label="Search items"
          className="pl-9"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
        />
      </div>
      <ItemsTable search={search} />
    </div>
  )
}
