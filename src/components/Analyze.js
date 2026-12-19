// Turns the shared column analysis (dataset-reader's analyzeDataset) into
// FilterPanel configuration: checkbox facets for dimensions, range sliders
// for numbers (measures, and numeric dimensions that repeat in a fact view),
// search fields, and card fields.

export const label = (name) => name.replace(/_/g, ' ')

export const buildFields = (analysis) => {
	const cols = analysis.columnMap
	const ff = []

	for (const name of analysis.dimensions) {
		const c = cols[name]
		if (c.kind === 'number') continue // a slider, below
		let order = 'frequency'
		if (c.kind === 'year' || c.derived === 'month') order = 'alpha' // most recent first
		else if (c.ordinal) order = 'numeric'
		ff.push({ title: label(name), field: name, isList: c.kind === 'list', order })
		if (c.kind === 'list') {
			ff.push({ title: `${label(name)} etc`, field: name, isList: true, etcOf: name, order: 'frequency' })
		}
	}

	for (const c of analysis.columns) {
		// ordinal dimensions that double as measures stay checkboxes
		const slider = c.role === 'measure' || (c.role === 'dimension' && c.kind === 'number')
		if (slider) ff.push({ title: label(c.name), field: c.name, type: 'range', unit: c.unit })
	}

	const sf = analysis.columns
		.filter((c) => c.role !== 'hidden' && (c.kind === 'text' || c.kind === 'category' || c.kind === 'list'))
		.map((c) => c.name)

	return { ff, sf, cardFields: analysis.card }
}

export const resolveImage = (src, imageBaseUrl) => {
	if (!src) return src
	if (/^https?:\/\//.test(src)) return src
	if (imageBaseUrl) return imageBaseUrl.replace(/\/$/, '') + '/' + String(src).replace(/^\//, '')
	return src
}

// Field/value lines for the detail popup. Clicking a value searches for it.
export const allKeys = (item, analysis, setQuery) => {
	return analysis.columns
		.filter((c) => c.role !== 'hidden' && c.kind !== 'image')
		.map((c, idx) => {
			const v = item[c.name]
			if (v == null || v === '') return null
			let value
			if (c.kind === 'link') {
				value = (
					<a href={v} target='_blank' rel='noopener noreferrer' onClick={(e) => e.stopPropagation()}>
						link
					</a>
				)
			} else if (c.kind === 'list') {
				value = String(v)
					.split(', ')
					.map((part, i) => (
						<span key={i} onClick={() => setQuery(part)}>
							{i > 0 ? ', ' : ''}
							{part}
						</span>
					))
			} else if (typeof v === 'number') {
				value = v.toLocaleString()
			} else {
				value = <span onClick={() => setQuery(String(v))}>{String(v)}</span>
			}
			return (
				<div key={idx}>
					<b>{label(c.name)}:</b> {value}
				</div>
			)
		})
}
