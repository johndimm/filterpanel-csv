import { useEffect, useRef, useState } from 'react'
import styles from './Cards.module.css'
import { allKeys, resolveImage } from './Analyze'

export const OneItem = ({ item, setOneItem, setQuery, analysis }) => {
	const detail = allKeys(item, analysis, setQuery)
	const { image, imageBaseUrl, title } = analysis.card
	const poster = image ? resolveImage(item[image], imageBaseUrl) : null

	return (
		<div className={styles.popup_background} onClick={() => setOneItem(null)}>
			<div className={styles.one_item} onClick={(e) => e.stopPropagation()}>
				<span className={styles.close} onClick={() => setOneItem(null)}>
					&times;
				</span>
				{poster && <img src={poster} alt='' onError={(e) => (e.currentTarget.style.display = 'none')} />}
				<div className={styles.item_details}>
					{title && <div className={styles.one_item_title}>{item[title]}</div>}
					{detail}
				</div>
			</div>
		</div>
	)
}

const Card = ({ item, onClick, cardFields }) => {
	const [badImage, setBadImage] = useState(false)
	const [shape, setShape] = useState(styles.unsized) // replaced once the image's size is known
	const title = cardFields.title ? item[cardFields.title] : ''
	const plot = cardFields.description ? item[cardFields.description] : ''
	const poster = resolveImage(item[cardFields.image], cardFields.imageBaseUrl)

	const onLoad = (e) => {
		const { naturalWidth: w, naturalHeight: h } = e.currentTarget
		setShape(w >= h ? `${styles.fitted} ${styles.wide}` : styles.fitted)
	}

	const showImage = !badImage && poster
	const layout = showImage ? shape : plot ? '' : styles.bare

	return (
		<div className={`${styles.item_card} ${layout}`} onClick={onClick} title={title}>
			{showImage ? (
				<img src={poster} alt={title} onLoad={onLoad} onError={() => setBadImage(true)} />
			) : (
				<div className={styles.text_card}>
					<div className={styles.item_plot}>{plot}</div>
				</div>
			)}
			{title && <div className={styles.card_title}>{title}</div>}
		</div>
	)
}

export const Cards = ({ filteredData, setOneItem, end, cardFields, onShort }) => {
	const grid = useRef(null)
	const hasMore = end < filteredData.length

	// Short cards may not fill the window, and then there is nothing to scroll to get more.
	useEffect(() => {
		if (!hasMore) return
		const observer = new ResizeObserver(([entry]) => {
			const height = entry.contentRect.height
			if (height > 0 && height < window.innerHeight) onShort()
		})
		observer.observe(grid.current)
		return () => observer.disconnect()
	}, [hasMore, end])

	return (
		<div className={styles.card_grid} ref={grid}>
			{filteredData.slice(0, end).map((val, idx) => (
				<Card item={val} key={`${idx}:${val[cardFields.image]}`} onClick={() => setOneItem(val)} cardFields={cardFields} />
			))}
		</div>
	)
}

export default { Cards, OneItem }
