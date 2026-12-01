const header = document.querySelector('.sticky-nav.wide');
const stickyNav = document.querySelector('.sticky-nav.wide nav');
const sections = [...document.querySelectorAll('section')];
const headerLinks = [...document.querySelectorAll('.sticky-nav.wide ul.reset-bullets li a')];
let windowWidth = window.innerWidth;

if (header) {
	let prevYPosition = 0;
	let direction = 'up';
	let activeSection = sections[0];

	const options = {
		//rootMargin: `${header.offsetHeight * -1}px`,
		rootMargin: "-100px 0px -50% 0px",
		//rootMargin: "-100px 0px -200px 0px",
		threshold: 0
	};

	const getTargetSection = (entry) => {
		const index = sections.findIndex((section) => section == entry.target);

		if (index >= sections.length - 1) {
			return entry.target;
		} else {
			return sections[index + 1];
		}
	};

	const shouldUpdate = (entry) => {
		if (direction === 'down' && !entry.isIntersecting) {
			return true;
		}

		if (direction === 'up' && entry.isIntersecting) {
			return true;
		}

		return false;
	};

	const updateMarker = (target) => {
		const id = target.id;

		if (!id) return;

		let link = headerLinks.find((l) => l.getAttribute('href') == `#${id}`);
		//console.log(link);

		link = link || headerLinks[0];

		let distanceFromLeft = link.getBoundingClientRect().left;
		const scrollWidth = document.body.scrollWidth;
		const headerWidth = header.offsetWidth;

		//link.scrollIntoView({ behavior: "instant", inline: "center" }); // This one works best.
		//link.scrollIntoView({ behavior: "smooth", inline: "center" });

		//link.scrollIntoView({ behavior: "smooth" });
		//link.scrollIntoView({ behavior: "smooth", block: "center" });
		//link.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });

		//console.log("scrollWidth = " + scrollWidth);
		//console.log("headerWidth = " + headerWidth);

		//console.log(distanceFromLeft);

		//let linkOffsetLeft = link.offsetLeft;
		//console.log((windowWidth - linkOffsetLeft) / 2);
//windowWidth
		stickyNav.scrollTo({
			top: 0,
			//left: linkOffsetLeft - 50,
			//left: (windowWidth - linkOffsetLeft) / 2,
			left: link.offsetLeft - ((windowWidth - link.offsetWidth) / 2),
			//behavior: "instant"
			behavior: "smooth"
		});

		if (scrollWidth > headerWidth) {
			distanceFromLeft = distanceFromLeft - ((scrollWidth - headerWidth) / 2);
		}

		header.style.setProperty('--markerWidth', `${link.clientWidth}px`);
		header.style.setProperty('--markerLeft', `${distanceFromLeft}px`);

		headerLinks.forEach(l => l.classList.remove('active'));
		link.classList.add('active');
	};

	const onIntersect = (entries) => {
		entries.forEach((entry) => {
			//console.log(entry);

			if (window.scrollY > prevYPosition) {
				direction = 'down';
			} else {
				direction = 'up';
			}

			prevYPosition = window.scrollY;

			const target = direction === 'down' ? getTargetSection(entry) : entry.target;

			//console.log(shouldUpdate(entry));

			if (shouldUpdate(entry)) {
				activeSection = target;
				//console.log("updateMarker function called within onIntersect block");
				updateMarker(target);
			}
		});
	};

	document.addEventListener('readystatechange', e => {
		if (e.target.readyState === 'complete') {
			//console.log("updateMarker function called within readystatechange block");
			//updateMarker(sections[0]);
			updateMarker(activeSection);
		}
	});

	function handleResize() {
		//console.log("updateMarker function called within handleResize block");

		let windowWidthNew = window.innerWidth

		if (windowWidth !== windowWidthNew){
			windowWidth = $(window).width();
			//console.log('Width changed');
			updateMarker(activeSection); 
		}
	}

	window.addEventListener("resize", handleResize);

	const observer = new IntersectionObserver(onIntersect, options);

	sections.forEach((section) => {
		observer.observe(section);
	});
}