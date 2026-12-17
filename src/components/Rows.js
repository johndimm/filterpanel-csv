import styles from './Rows.module.css'
import { label } from './Analyze'

const MAX_COLUMNS = 14

// Table view for datasets without images. Shows the title first, then the
// highest-ranked dimensions and the measures; click a row for all fields.
const pickColumns = (analysis) => {
	const cols = analysis.columnMap
	const out = []
	if (analysis.card.title) out.push(analysis.card.title)
	for (const d of analysis.dimensions) if (!cols[d].derived && !out.includes(d)) out.push(d)
	for (const m of analysis.measures) if (!out.includes(m)) out.push(m)
	for (const d of analysis.dimensions) if (!out.includes(d)) out.push(d)
	return out.slice(0, MAX_COLUMNS)
}

const cell = (v, col) => {
	if (v == null) return ''
	if (col && col.kind === 'link') return <a href={v}>link</a>
	if (typeof v === 'number') return v.toLocaleString()
	return String(v)
}

const Rows = ({ filteredData, end, setOneItem, analysis }) => {
	const columns = pickColumns(analysis)
	return (
		<table className={styles.rows}>
			<thead>
				<tr>
					{columns.map((c) => (
						<th key={c}>{label(c)}</th>
					))}
				</tr>
			</thead>
			<tbody>
				{filteredData.slice(0, end).map((row, i) => (
					<tr key={i} onClick={() => setOneItem(row)}>
						{columns.map((c) => (
							<td key={c} className={typeof row[c] === 'number' ? styles.num : undefined}>
								{cell(row[c], analysis.columnMap[c])}
							</td>
						))}
					</tr>
				))}
			</tbody>
		</table>
	)
}

export default Rows
