import React, { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/router'
import FilterPanel from '../filterpanel'
import styles from './Main.module.css'
import Head from 'next/head'
import { readDataset, readFile, analyzeDataset, setWasmUrl, loadOverrides, saveOverrides } from 'dataset-reader'
import { OpenPage } from 'dataset-reader/reader/open-page.js'
import { buildFields } from './Analyze'
import { Cards, OneItem } from './Cards'
import Rows from './Rows'

const ITEMS_PER_PAGE = 30

// A file opened while a URL dataset is showing, on its way to the front page.
// The address must stop naming that dataset, and its title and image base don't apply to the file.
let openedFile = null

const Main = ({ url, imageBaseUrl, title }) => {
	const router = useRouter()
	const [view, setView] = useState(url || openedFile ? 'explore' : 'open')
	const [loading, setLoading] = useState(!!(url || openedFile))
	const [error, setError] = useState(null)
	const [source, setSource] = useState(url ? { url, name: title || url } : null)
	const [overrides, setOverrides] = useState({})
	const [analysis, setAnalysis] = useState(null)
	const raw = useRef(null) // rows as read, before analysis

	const [data, setData] = useState([])
	const [filteredData, setFilteredData] = useState([])
	const [oneItem, setOneItem] = useState(null)
	const [page, setPage] = useState(0)
	const [query, setQuery] = useState('')
	const [filterFields, setFilterFields] = useState([])
	const [searchFields, setSearchFields] = useState([])
	const [cardFields, setCardFields] = useState({})
	const [analysisId, setAnalysisId] = useState(0) // a new analysis starts with clean filters

	const keyOf = (src) => (src ? src.url || 'file:' + src.name : '')

	const analyze = (rows, ov) => {
		const a = analyzeDataset(rows, { imageBaseUrl, overrides: ov, repeated: raw.current.repeated })
		const fields = buildFields(a)
		setAnalysis(a)
		setCardFields(fields.cardFields)
		setFilterFields(fields.ff)
		setSearchFields(fields.sf)
		setData(a.rows)
		setFilteredData(a.rows)
		setPage(0)
		setOneItem(null)
		setAnalysisId((n) => n + 1)
	}

	const accept = (result, src) => {
		raw.current = result
		const ov = loadOverrides(keyOf(src))
		setOverrides(ov)
		setSource({ ...src, sql: result.sql, table: result.source })
		analyze(result.rows, ov)
	}

	useEffect(() => {
		if (!url) return
		const src = { url, name: title || url }
		setLoading(true)
		setError(null)
		setView('explore')
		// Use the wasm that matches the installed sql.js (copied to public/ on install).
		setWasmUrl(new URL('/sql-wasm.wasm', window.location.href).href)
		readDataset(url)
			.then((result) => accept(result, src))
			.catch((err) => {
				setError(`Could not load ${url}: ${err.message || err}`)
				setView('open')
			})
			.finally(() => setLoading(false))
	}, [url])

	const showFile = (result, name) => {
		try {
			accept(result, { name })
			setView('explore')
		} catch (err) {
			setError(`Could not read ${name}: ${err.message || err}`)
			setView('open')
		} finally {
			setLoading(false)
		}
	}

	useEffect(() => {
		if (url || !openedFile) return
		const { result, name } = openedFile
		openedFile = null
		showFile(result, name)
	}, [])

	const openUrl = (u, name, imgBase) => {
		const q = { url: u }
		if (name) q.title = name
		if (imgBase) q.imageBaseUrl = imgBase
		// Pushing the URL we are already on would not reload, leaving the Open page up.
		if (u === url) {
			window.location.assign(`/FetchCSV?${new URLSearchParams(q)}`)
			return
		}
		router.push({ pathname: '/FetchCSV', query: q })
	}

	const openFile = async (file) => {
		setLoading(true)
		setError(null)
		let result
		try {
			setWasmUrl(new URL('/sql-wasm.wasm', window.location.href).href)
			result = await readFile(file)
		} catch (err) {
			setError(`Could not read ${file.name}: ${err.message || err}`)
			setLoading(false)
			return
		}
		if (url) {
			openedFile = { result, name: file.name }
			router.push('/')
			return
		}
		showFile(result, file.name)
	}

	const applyOverrides = (ov) => {
		saveOverrides(keyOf(source), ov)
		setOverrides(ov)
		analyze(raw.current.rows, ov)
		setView('explore')
	}

	const showOpen = view === 'open' || (!analysis && !loading)
	const openPage = showOpen ? (
		<div className={styles.openPage}>
			<Head>
				<title>Open · Filterpanel</title>
			</Head>
			<div className={styles.openHeader}>
				<span className={styles.appTitle}>Filterpanel</span>
				<span className={styles.appSubtitle}>a filter panel generated from a CSV file</span>
			</div>
			<OpenPage
				app='filterpanel'
				analysis={analysis}
				source={source}
				overrides={overrides}
				loading={loading}
				error={error}
				onOpenUrl={openUrl}
				onOpenFile={openFile}
				onApply={applyOverrides}
				onExplore={() => setView('explore')}
				links={[
					{ label: 'Guide', href: '/guide' },
					{ label: 'Examples', href: '/examples' },
					{ label: 'About', href: '/about' },
				]}
			/>
		</div>
	) : null

	if (!showOpen && (loading || !analysis))
		return (
			<div className={styles.popup_background}>
				<div className={styles.spinner}></div>
			</div>
		)

	const isBottom = (el) => el.clientHeight > 0 && el.scrollTop + el.clientHeight + 1 > el.scrollHeight

	const onScroll = (e) => {
		if (isBottom(e.nativeEvent.srcElement)) setPage(page + 1)
	}

	if (!analysis) return <div>{openPage}</div>

	const selectedItem = oneItem ? (
		<OneItem item={oneItem} setOneItem={setOneItem} setQuery={setQuery} analysis={analysis} />
	) : null

	const start = page * ITEMS_PER_PAGE
	const end = start + ITEMS_PER_PAGE

	const items = cardFields.image ? (
		<Cards filteredData={filteredData} start={start} end={end} setOneItem={setOneItem} cardFields={cardFields} onShort={() => setPage(page + 1)} />
	) : (
		<Rows filteredData={filteredData} start={start} end={end} setOneItem={setOneItem} analysis={analysis} />
	)

	// The explore view stays mounted under the Open page, so Open, then Explore keeps the filters.
	return (
		<div>
			{openPage}
			{!showOpen && (
				<Head>
					<title>{source && source.name ? `${source.name} · Filterpanel` : 'Filterpanel'}</title>
					<meta
						name='viewport'
						content='width=device-width, initial-scale=.5, maximum-scale=10.0, minimum-scale=.25, user-scalable=yes'
					/>
				</Head>
			)}

			<div key={analysisId} hidden={showOpen}>
				<div className={styles.app} onScroll={onScroll}>
					<div className={styles.filterPanelContainer}>
						<FilterPanel
							originalArray={data}
							callback={setFilteredData}
							query={query}
							filterFields={filterFields}
							searchFields={searchFields}
							onOpen={() => setView('open')}
						/>
					</div>
					<div className={styles.results}>
						<div className={styles.resultCount}>
							{source && source.name ? <b className={styles.datasetName}>{source.name}</b> : null}
							{filteredData.length.toLocaleString()} of {data.length.toLocaleString()}
						</div>
						{items}
						{selectedItem}
					</div>
				</div>
			</div>
		</div>
	)
}

export default Main
