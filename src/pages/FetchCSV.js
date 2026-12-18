import { useRouter } from 'next/router';
import Main from '../components/Main'

function FetchCSV() {
    const router = useRouter();
	const url = router.query.url;
	const imageBaseUrl = router.query.imageBaseUrl || '';
	const title = router.query.title || '';
	if (!url) return null;
		return (
			<div>
				<Main key={url} url={url} imageBaseUrl={imageBaseUrl} title={title} />
			</div>
		)

}


export default FetchCSV