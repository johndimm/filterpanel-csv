import React, { useEffect, useState } from 'react'
import FilterPanel from '../filterpanel'
import styles from './Main.module.css'
import Head from 'next/head'
import { readDataset, parseCSV, analyzeDataset, setWasmUrl } from 'dataset-reader'
import { buildFields } from './Analyze'
import { Cards, OneItem } from './Cards'
import Rows from './Rows'

const ITEMS_PER_PAGE = 30

const Main = ({ url, csvBuffer, imageBaseUrl }) => {
	const [data, setData] = useState([])
	const [filteredData, setFilteredData] = useState([])
	const [oneItem, setOneItem] = useState(null)
	const [page, setPage] = useState(0)
	const [query, setQuery] = useState('')
	const [spinnerDisplay, setSpinnerDisplay] = useState('block')
	const [filterFields, setFilterFields] = useState([])
	const [searchFields, setSearchFields] = useState([])
	const [analysis, setAnalysis] = useState(null)
	const [cardFields, setCardFields] = useState({})
	const [error, setError] = useState(null)

	const acceptRows = (rows) => {
		const a = analyzeDataset(rows, { imageBaseUrl })
		const fields = buildFields(a)

		setAnalysis(a)
		setCardFields(fields.cardFields)
		setFilterFields(fields.ff)
		setSearchFields(fields.sf)

		setData(a.rows)
		setFilteredData(a.rows)

		setSpinnerDisplay('none')
	}

	const isBottom = (el) => {
		return el.scrollTop + el.clientHeight + 1 > el.scrollHeight
	}

	const onScroll = (e) => {
		const el = e.nativeEvent.srcElement
		if (isBottom(el)) {
			nextPage()
		}
	}

	useEffect(() => {
		if (url) {
			fetchData(url)
		}
		if (csvBuffer && csvBuffer.length > 0) {
			const { rows } = parseCSV(csvBuffer)
			acceptRows(rows)
		}
	}, [url])

	const nextPage = () => {
		setPage(page + 1)
	}

	const fetchData = async (url) => {
		try {
			// Use the wasm that matches the installed sql.js (copied to public/ on install).
			setWasmUrl(new URL('/sql-wasm.wasm', window.location.href).href)
			const { rows } = await readDataset(url)
			acceptRows(rows)
		} catch (err) {
			setError(err.message || String(err))
			setSpinnerDisplay('none')
		}
	}

	if (error) return <div className={styles.error}>Could not load {url}: {error}</div>

	const selectedItem = oneItem ? (
		<OneItem item={oneItem} setOneItem={setOneItem} setQuery={setQuery} analysis={analysis} />
	) : null

	const start = page * ITEMS_PER_PAGE
	const end = start + ITEMS_PER_PAGE

	const items = cardFields.image ? (
		<Cards
			filteredData={filteredData}
			start={start}
			end={end}
			setOneItem={setOneItem}
			cardFields={cardFields}
		/>
	) : (
		<Rows filteredData={filteredData} start={start} end={end} setOneItem={setOneItem} analysis={analysis} />
	)

	if (data.length === 0)
		return (
			<div className={styles.popup_background} style={{ display: spinnerDisplay }}>
				<div className={styles.spinner}></div>
			</div>
		)

	return (
		<div>
			<Head>
				<meta
					name='viewport'
					content='width=device-width, initial-scale=.5, maximum-scale=10.0, minimum-scale=.25, user-scalable=yes'
				/>
			</Head>

			<div className={styles.app} onScroll={onScroll}>
				<div className={styles.filterPanelContainer}>
					<FilterPanel
						originalArray={data}
						callback={setFilteredData}
						query={query}
						filterFields={filterFields}
						searchFields={searchFields}
					/>
				</div>
				<div className={styles.results}>
					<div className={styles.resultCount}>
						{filteredData.length.toLocaleString()} of {data.length.toLocaleString()}
					</div>
					{items}
					{selectedItem}
				</div>
			</div>
		</div>
	)
}

export default Main
