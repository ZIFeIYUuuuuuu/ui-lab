const button = document.querySelector('button')
button.onpointerdown = () => button.classList.add('pressed')
button.onlostpointercapture = button.onpointerup = () => button.classList.remove('pressed')
