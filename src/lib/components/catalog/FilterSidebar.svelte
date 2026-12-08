<script lang="ts">
	import { navigating } from '$app/state';
	import { Sparkles, RotateCcw, Check } from '@lucide/svelte';

    import {
		COLOR_FAMILY_OPTIONS,
		type CatalogFilters,
		type ColorFamilyOption,
		type Gender,
		type VariantColorOption,
	} from '$lib/types';
	import { createColorsQuery, createSizesQuery } from '$lib/queries/variants.queries';
	import FilterSection from './FilterSection.svelte';
	import Switch from '$lib/components/ui/Switch.svelte';
	import Checkbox from '$lib/components/ui/Checkbox.svelte';
	import InputNumber from '$lib/components/ui/InputNumber.svelte';
	import Skeleton from '$lib/components/ui/Skeleton.svelte';
	import Tooltip from '$lib/components/ui/Tooltip.svelte';
	import { countActiveFilters } from '$lib/utils/filters';
	import { createCategoriesQuery } from '$lib/queries/categories.queries';
	import { createBrandsQuery } from '$lib/queries/brands.queries';
	import { createAttributeDefinitionsQuery } from '$lib/queries/attributes.queries';

	interface Props {
		filters  : CatalogFilters;
		onchange : ( updated: Partial<CatalogFilters> ) => void;
		onReset  : () => void;
		class?   : string;
	}

	let {
		filters,
		onchange,
		onReset,
		class : className = '',
	}: Props = $props();

	const categoriesQuery = createCategoriesQuery();
	const brandsQuery     = createBrandsQuery();
	const colorsQuery     = createColorsQuery();
	const sizesQuery      = createSizesQuery( () => filters.subcategorySlug );
	const attributesQuery = createAttributeDefinitionsQuery();

	const GENDERS: { value: Gender; label: string }[] = [
		{ value: 'HOMBRE', label: 'Hombre' },
		{ value: 'MUJER',  label: 'Mujer' },
		{ value: 'UNISEX', label: 'Unisex' },
	];

	const activeTotal = $derived( countActiveFilters( filters ) );

	const availableColorFamilySet = $derived.by<Set<string>>( (): Set<string> => {
		const rawColors: VariantColorOption[] = colorsQuery.data ?? [];
		const set: Set<string> = new Set();

		for ( const col of rawColors ) {
			const family: string | undefined = col.colorFamily?.trim().toUpperCase();
			if ( family ) {
				set.add( family );
			}
		}

		return set;
	});

	const colorFamilyOptions = $derived<ColorFamilyOption[]>(
		availableColorFamilySet.size > 0
			? COLOR_FAMILY_OPTIONS.filter( ( opt: ColorFamilyOption ): boolean => availableColorFamilySet.has( opt.value ) )
			: COLOR_FAMILY_OPTIONS
	);

	// Toggles
	const toggleGender = ( gender: Gender ): void => {
		const current = filters.genders;
		const next    = current.includes( gender )
			? current.filter( ( g ) => g !== gender )
			: [ ...current, gender ];
		onchange({ genders: next, page: 1 });
	};

	const toggleBrand = ( slug: string ): void => {
		const current = filters.brandSlugs;
		const next    = current.includes( slug )
			? current.filter( ( s ) => s !== slug )
			: [ ...current, slug ];
		onchange({ brandSlugs: next, page: 1 });
	};

	const toggleColor = ( family: string ): void => {
		const current = filters.colorFamilies;
		const next    = current.includes( family )
			? current.filter( ( f ) => f !== family )
			: [ ...current, family ];
		onchange({ colorFamilies: next, page: 1 });
	};

	const toggleSize = ( size: string ): void => {
		const current = filters.sizes;
		const next    = current.includes( size )
			? current.filter( ( s ) => s !== size )
			: [ ...current, size ];
		onchange({ sizes: next, page: 1 });
	};

	let pendingCategorySlug = $state<string | null | undefined>( undefined );

	$effect( () => {
		if ( !navigating.to ) {
			pendingCategorySlug = undefined;
		}
	});

	const activeCategorySlug = $derived<string | null>(
		pendingCategorySlug !== undefined ? pendingCategorySlug : filters.categorySlug
	);

	const selectCategory = ( slug: string | null ): void => {
		pendingCategorySlug = slug;
		onchange({
			categorySlug    : slug,
			subcategorySlug : null,
			page            : 1,
		});
	};

	const selectSubcategory = ( slug: string | null ): void => {
		onchange({
			subcategorySlug : slug,
			page            : 1,
		});
	};

	const toggleAttribute = ( attrSlug: string, optionSlug: string ): void => {
		const currentAttrs = { ...filters.attributes };
		const currentVals  = currentAttrs[ attrSlug ] ?? [];
		const nextVals     = currentVals.includes( optionSlug )
			? currentVals.filter( ( v ) => v !== optionSlug )
			: [ ...currentVals, optionSlug ];

		if ( nextVals.length === 0 ) {
			delete currentAttrs[ attrSlug ];
		} else {
			currentAttrs[ attrSlug ] = nextVals;
		}

		onchange({ attributes: currentAttrs, page: 1 });
	};

	// Local price min/max inputs
	let localMin = $state( '' );
	let localMax = $state( '' );

	$effect( () => {
		localMin = filters.priceMin?.toString() ?? '';
		localMax = filters.priceMax?.toString() ?? '';
	} );

	const applyPrice = (): void => {
		const min: number | null = localMin.trim() !== '' ? Number( localMin ) : null;
		const max: number | null = localMax.trim() !== '' ? Number( localMax ) : null;
		onchange({ priceMin: min, priceMax: max, page: 1 });
	};
</script>

<aside class="flex flex-col gap-2 w-full { className }">
	<!-- Top Bar: Title & Reset -->
	<div class="flex items-center justify-between pb-3 border-b border-border">
		<div class="flex items-center gap-2">
			<Sparkles class="w-4 h-4 text-rose-500" />
			<h2 class="text-sm font-bold uppercase tracking-wider text-primary">
				Filtros
			</h2>
			{#if ( activeTotal > 0 )}
				<span class="glow-pill-active px-2 py-0.5 rounded-full text-xs font-bold text-white border">
					{ activeTotal }
				</span>
			{/if}
		</div>

		{#if ( activeTotal > 0 )}
			<button
				type="button"
				onclick={ onReset }
				class="inline-flex items-center gap-1 text-xs text-rose-500 hover:text-rose-600 font-medium cursor-pointer"
			>
				<RotateCcw class="w-3 h-3" />
				<span>Limpiar</span>
			</button>
		{/if}
	</div>

	<!-- Toggles: Ofertas & Stock -->
	<div class="py-3 flex flex-col gap-3 border-b border-border/70">
		<Switch
			checked={ filters.onlyOnSale }
			label="Solo en oferta"
			onchange={ ( val ) => onchange({ onlyOnSale: val, page: 1 }) }
		/>
		<Switch
			checked={ filters.onlyInStock }
			label="Solo con stock"
			onchange={ ( val ) => onchange({ onlyInStock: val, page: 1 }) }
		/>
	</div>

	<!-- Categorías -->
	<FilterSection
		title="Categoría"
		activeCount={ activeCategorySlug ? 1 : 0 }
	>
		<div class="flex flex-col gap-1.5 text-xs">
			<button
				type="button"
				onclick={ () => selectCategory( null ) }
				class="glow-interactive text-left py-1.5 px-2.5 rounded-xl border cursor-pointer { !activeCategorySlug ? 'glow-pill-active font-bold text-white' : 'glow-pill-hover border-transparent text-secondary hover:text-primary' }"
			>
				Todas las categorías
			</button>

			{#if ( categoriesQuery.isPending )}
				<!-- Skeleton de Categorías -->
				<div class="flex flex-col gap-1.5 pt-1">
					{#each Array( 5 ) as _}
						<div class="flex items-center justify-between py-1.5 px-2">
							<Skeleton rounded="md" class="h-3.5 w-24" />
							<Skeleton rounded="full" class="h-3 w-6" />
						</div>
					{/each}
				</div>
			{:else if ( categoriesQuery.data )}
				{#each categoriesQuery.data as cat}
					{@const isSelectedCat = activeCategorySlug === cat.slug}
					{@const isFetchingSubcats = isSelectedCat && ( categoriesQuery.isFetching || Boolean( navigating.to ) )}
					{@const totalCatCount = cat.subcategories?.reduce( ( sum, s ) => sum + ( s._count?.products ?? 0 ), 0 ) ?? 0}
					<div class="flex flex-col">
						<button
							type="button"
							onclick={ () => selectCategory( cat.slug ) }
							class="glow-interactive text-left py-1.5 px-2.5 rounded-xl border flex items-center justify-between cursor-pointer { isSelectedCat ? 'glow-pill-active font-bold text-white' : 'glow-pill-hover border-transparent text-secondary hover:text-primary' }"
						>
							<span>{ cat.name }</span>
							{#if ( totalCatCount > 0 )}
								<span class="text-[10px] { isSelectedCat ? 'text-white/85' : 'text-muted-text' }">({ totalCatCount })</span>
							{/if}
						</button>

						<!-- Subcategorías cascada -->
						{#if ( isFetchingSubcats )}
							<div class="pl-4 py-1.5 flex flex-col gap-1.5 border-l-2 border-rose-400/35 my-1">
								{#each Array( Math.max( 2, Math.min( 4, cat.subcategories?.length ?? 3 ) ) ) as _}
									<div class="flex items-center justify-between py-1 px-2.5">
										<Skeleton rounded="md" class="h-3 w-24" />
										<Skeleton rounded="full" class="h-2.5 w-5" />
									</div>
								{/each}
							</div>
						{:else if ( isSelectedCat && ( cat.subcategories?.length ?? 0 ) > 0 )}
							<div class="pl-4 py-1 flex flex-col gap-1 border-l-2 border-rose-400/35 my-1">
								{#each ( cat.subcategories ?? [] ) as sub}
									{@const isSelectedSub = filters.subcategorySlug === sub.slug}
									<button
										type="button"
										onclick={ () => selectSubcategory( isSelectedSub ? null : sub.slug ) }
										class="glow-interactive text-left py-1 px-2.5 rounded-xl border text-[11px] flex items-center justify-between cursor-pointer { isSelectedSub ? 'glow-pill-active font-bold text-white' : 'glow-pill-hover border-transparent text-secondary hover:text-primary' }"
									>
										<span>{ sub.name }</span>
										{#if ( sub._count?.products !== undefined )}
											<span class="text-[9px] { isSelectedSub ? 'text-white/85' : 'text-muted-text' }">({ sub._count.products })</span>
										{/if}
									</button>
								{/each}
							</div>
						{/if}
					</div>
				{/each}
			{/if}
		</div>
	</FilterSection>

	<!-- Género -->
	<FilterSection
		title="Género"
		activeCount={ filters.genders.length }
	>
		<div class="flex flex-col gap-2">
			{#each GENDERS as gen}
				<Checkbox
					checked={ filters.genders.includes( gen.value ) }
					label={ gen.label }
					onchange={ () => toggleGender( gen.value ) }
				/>
			{/each}
		</div>
	</FilterSection>

	<!-- Rango de Precio -->
	<FilterSection
		title="Precio (CLP)"
		activeCount={ ( filters.priceMin !== null || filters.priceMax !== null ) ? 1 : 0 }
	>
		<div class="flex flex-col gap-2.5">
			<div class="flex items-center gap-1.5">
				<InputNumber
					bind:value={ localMin }
					min={ 0 }
					size="sm"
					placeholder="Mín"
					aria-label="Precio mínimo"
					class="font-mono"
				/>
				<span class="text-xs text-muted-text shrink-0">-</span>
				<InputNumber
					bind:value={ localMax }
					min={ 0 }
					size="sm"
					placeholder="Máx"
					aria-label="Precio máximo"
					class="font-mono"
				/>
			</div>

			<button
				type="button"
				onclick={ applyPrice }
				class="glow-interactive glow-pill-soft-hover group w-full py-2 text-xs font-semibold rounded-full bg-elevated text-primary border border-border cursor-pointer"
			>
				<span aria-hidden="true" class="glow-shimmer"></span>
				<span class="relative z-10">Aplicar rango</span>
			</button>
		</div>
	</FilterSection>

	<!-- Color -->
	{#if ( colorsQuery.isPending || colorFamilyOptions.length > 0 )}
		<FilterSection
			title="Familia de Color"
			activeCount={ filters.colorFamilies.length }
		>
			{#if ( colorsQuery.isPending )}
				<!-- Skeleton Grid de Colores -->
				<div class="flex flex-wrap items-center gap-2">
					{#each Array( 12 ) as _}
						<Skeleton rounded="full" class="w-6 h-6" />
					{/each}
				</div>
			{:else}
				<div class="flex flex-wrap items-center gap-2">
					{#each colorFamilyOptions as famOpt ( famOpt.value )}
						{@const isSelected = filters.colorFamilies.includes( famOpt.value )}
						{@const isLightFam = famOpt.value === 'WHITE' || famOpt.value === 'SILVER' || famOpt.value === 'BEIGE' || famOpt.value === 'TRANSPARENT' || famOpt.value === 'YELLOW'}
						<Tooltip text={ famOpt.label }>
							{#snippet children()}
								<button
									type="button"
									onclick={ () => toggleColor( famOpt.value ) }
									aria-label="Color { famOpt.label }"
									aria-pressed={ isSelected }
									class="w-6 h-6 rounded-full border transition-all cursor-pointer flex items-center justify-center { isSelected ? 'ring-2 ring-rose-500 ring-offset-2 ring-offset-subtle border-white scale-110' : ( famOpt.value === 'TRANSPARENT' ? 'border-dashed border-secondary/70 hover:scale-105' : 'border-border hover:scale-105' ) }"
									style={ famOpt.value === 'MULTICOLOR'
										? 'background: conic-gradient(#ef4444, #eab308, #22c55e, #3b82f6, #ec4899, #ef4444);'
										: `background-color: ${ famOpt.sampleHex };` }
								>
									{#if ( isSelected )}
										<Check class="w-3 h-3 { isLightFam ? 'text-black' : 'text-white' }" />
									{/if}
								</button>
							{/snippet}
						</Tooltip>
					{/each}
				</div>
			{/if}
		</FilterSection>
	{/if}

	<!-- Tallas -->
	{#if ( sizesQuery.isPending || sizesQuery.isFetching || ( sizesQuery.data?.length ?? 0 ) > 0 )}
		<FilterSection
			title="Talla"
			activeCount={ filters.sizes.length }
		>
			{#if ( sizesQuery.isPending || sizesQuery.isFetching )}
				<!-- Skeleton Chips de Tallas -->
				<div class="flex flex-wrap gap-1.5">
					{#each Array( 6 ) as _}
						<Skeleton rounded="xl" class="h-8 w-11" />
					{/each}
				</div>
			{:else if ( sizesQuery.data )}
				<div class="flex flex-wrap gap-1.5">
					{#each sizesQuery.data as sz ( sz.id )}
						{@const isSelected = filters.sizes.includes( sz.name )}
						<button
							type="button"
							onclick={ () => toggleSize( sz.name ) }
							class="glow-interactive px-3 py-1.5 text-xs font-mono rounded-xl border cursor-pointer { isSelected ? 'glow-pill-active text-white font-bold' : 'glow-pill-soft-hover bg-subtle border-border text-secondary hover:text-primary' }"
						>
							<span aria-hidden="true" class="glow-shimmer"></span>
							<span class="relative z-10">{ sz.name }</span>
						</button>
					{/each}
				</div>
			{/if}
		</FilterSection>
	{/if}

	<!-- Marcas -->
	{#if ( brandsQuery.isPending || ( brandsQuery.data?.length ?? 0 ) > 0 )}
		<FilterSection
			title="Marca"
			activeCount={ filters.brandSlugs.length }
		>
			{#if ( brandsQuery.isPending )}
				<!-- Skeleton Lista de Marcas con Checkboxes -->
				<div class="flex flex-col gap-2 max-h-48 pr-1">
					{#each Array( 4 ) as _}
						<div class="flex items-center justify-between py-1">
							<div class="flex items-center gap-2">
								<Skeleton rounded="md" class="w-4 h-4" />
								<Skeleton rounded="md" class="h-3.5 w-24" />
							</div>
							<Skeleton rounded="full" class="h-3 w-5" />
						</div>
					{/each}
				</div>
			{:else if ( brandsQuery.data )}
				<div class="flex flex-col gap-2 max-h-48 overflow-y-auto pr-1">
					{#each brandsQuery.data as br}
						<Checkbox
							checked={ filters.brandSlugs.includes( br.slug ) }
							label={ br.name }
							count={ br._count?.products }
							onchange={ () => toggleBrand( br.slug ) }
						/>
					{/each}
				</div>
			{/if}
		</FilterSection>
	{/if}

	<!-- Atributos Dinámicos (Material, Calce/Fit, Temporada, etc.) -->
	{#if ( attributesQuery.isPending )}
		<!-- Skeleton de Atributos -->
		<FilterSection
			title="Atributos"
			activeCount={ 0 }
			defaultOpen={ false }
		>
			<div class="flex flex-col gap-2 max-h-40 pr-1">
				{#each Array( 3 ) as _}
					<div class="flex items-center justify-between py-1">
						<div class="flex items-center gap-2">
							<Skeleton rounded="md" class="w-4 h-4" />
							<Skeleton rounded="md" class="h-3.5 w-20" />
						</div>
						<Skeleton rounded="full" class="h-3 w-5" />
					</div>
				{/each}
			</div>
		</FilterSection>
	{:else if ( attributesQuery.data )}
		{#each attributesQuery.data as attr}
			{#if ( attr.isFilterable && ( attr.options?.length ?? 0 ) > 0 )}
				{@const activeInAttr = filters.attributes[ attr.slug ]?.length ?? 0}
				<FilterSection
					title={ attr.name }
					activeCount={ activeInAttr }
					defaultOpen={ false }
				>
					<div class="flex flex-col gap-2 max-h-40 overflow-y-auto pr-1">
						{#each attr.options as opt}
							{@const isChecked = filters.attributes[ attr.slug ]?.includes( opt.filterSlug ) ?? false}
							<Checkbox
								checked={ isChecked }
								label={ opt.displayValue }
								count={ opt._count?.productAttributes }
								onchange={ () => toggleAttribute( attr.slug, opt.filterSlug ) }
							/>
						{/each}
					</div>
				</FilterSection>
			{/if}
		{/each}
	{/if}
</aside>
