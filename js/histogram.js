class Histogram {

    width = window.innerWidth * 0.3;
    height = canvasHeight || window.innerHeight * 0.7;
    margin = {top: this.height / 5, right: this.width / 10, bottom: this.height / 5, left: this.width / 10};
    numberOfBins = 100;

    constructor(svgSelector, isoValue) {
        this.density = isoValue;
        this.intensity = 1.0;
        this.svg = svgSelector
            .append("svg")
            .attr("width", this.width)
            .attr("height", this.height)

        this.setupEmptyHistogram();
        this.createEditor();
        this.createColorPalette();

    }

    setupEmptyHistogram() {

        // scales
        this.x = d3.scaleLinear()
            .domain([0, 1])
            .range([this.margin.left, this.width - this.margin.left - this.margin.right]);

        this.y = d3.scaleLinear()
            .domain([0, 1])
            .range([this.height - this.margin.bottom - this.margin.top, this.margin.top]);

        // append bars without values
        let initialData = new Array(this.numberOfBins).fill(0);
        let bins = d3.bin().thresholds(this.numberOfBins)(initialData);
        this.svg
            .append("g")
            .attr("transform", "translate(0," + (this.height - this.margin.bottom - this.margin.top) + ")")
            .selectAll("rect")
            .data(bins)
            .enter().append("rect");

        // axes
        this.svg.append("g")
            .attr("class", "x-axis")
            .attr("transform", "translate(0," + (this.height - this.margin.bottom - this.margin.top) + ")")
            .call(d3.axisBottom(this.x))
            .append("text")
            .attr("x", this.width - this.margin.right - 60)
            .attr("y", 30)
            .attr("text-anchor", "middle")
            .attr("fill", "white")
            .text("Density");

        this.svg.append("g")
            .attr("class", "y-axis")
            .attr("transform", "translate(" + this.margin.left + ", 0)")
            .call(d3.axisLeft(this.y))
            .append("text")
            .attr("transform", "rotate(-90)")
            .attr("x", -this.margin.top - 10)
            .attr("y", -30)
            .attr("text-anchor", "middle")
            .attr("fill", "white")
            .text("Intensity");
    }

    updateHistogram(densityValues) {

        // calculate the bins based on the new density values
        let bins = d3.bin().domain([0.0, 1.0]).thresholds(this.numberOfBins)(densityValues);

        // calculate new y-Axis scale
        let max = d3.max(bins, d => d.length);
        let y = d3.scalePow()
            .exponent(0.2)
            .domain([0, max])
            .range([this.margin.bottom, 0]);

        // update bars with new data
        this.svg.select("g")
            .selectAll("rect")
            .data(bins)
            .join("rect")
            .transition().duration(400)
            .attr("x", d => this.x(d.x0) + 1)
            .attr("y", y(max))
            .attr("width", d => Math.max(0, this.x(d.x1) - this.x(d.x0) - 1))
            .attr("height", d => y(0) - y(d.length))
            .attr("fill", "#555555");

        // update x-axis
        this.svg.select(".x-axis")
            .transition()
            .call(d3.axisBottom(this.x));

        // update y-axis
        this.svg.select(".y-axis")
            .transition()
            .call(d3.axisLeft(this.y));
    }

    createEditor() {
        // Append a line element to the svg
        let line = this.svg.append("line")
            .attr("id", "vline")
            .attr("x1", this.x(this.density))
            .attr("x2", this.x(this.density))
            .attr("y1", this.margin.top)
            .attr("y2", this.height - this.margin.bottom - this.margin.top)
            .attr("stroke", "white")
            .attr("stroke-width", 2);

        // Append a circle element to the svg at the top of the line
        let circle = this.svg.append("circle")
            .attr("id", "vcircle")
            .attr("cx", this.x(this.density))
            .attr("cy", this.margin.top)
            .attr("r", 8)
            .attr("fill", "white");

        let drag = d3.drag()
            .on("drag", function (event) {
                this.density = Math.min(Math.max(0, this.x.invert(event.x)), 1);
                this.intensity = Math.min(Math.max(0, this.y.invert(event.y)), 1);

                // Update line and circle positions
                line.attr("x1", this.x(this.density))
                    .attr("x2", this.x(this.density))
                    .attr("y1", this.y(this.intensity));

                circle.attr("cx", this.x(this.density))
                    .attr("cy", this.y(this.intensity));

                requestAnimationFrame(paint);
            }.bind(this));


        circle.call(drag)
            .on("mouseover", function () {
                circle.style("cursor", "pointer");
            })
            .on("mouseout", function () {
                circle.style("cursor", "default");
            });

    }

    createColorPalette() {
        const rainbow = d3.scaleSequential(d3.interpolateRainbow).domain([1, 22]);
        const colors = Array.from({length: 19}, (_, i) => rainbow(i + 1));
        colors.push("#FFF");
        const colorSize = ((this.width - this.margin.left - this.margin.bottom - this.margin.top) / 19);
        const colorSpacing = 5;

        const colorPalette = this.svg.append("g")
            .attr("transform", "translate(" + this.margin.left + "," + (this.margin.left) + ")");

        colorPalette.selectAll("rect")
            .data(colors)
            .enter()
            .append("rect")
            .attr("x", (d, i) => i * (colorSize + colorSpacing) + colorSpacing)
            .attr("y", colorSpacing)
            .attr("width", colorSize)
            .attr("height", colorSize)
            .attr("fill", d => d)
            .attr("stroke", "black")
            .attr("cursor", "pointer")
            .on("click", (event, color) => {
                this.updateVisualization(color);
            });
    }

    updateVisualization(color) {

        this.svg.select("#vcircle").attr("fill", color);
        this.svg.select("#vline").attr("stroke", color);

        let d3Color = d3.color(color);
        surfaceColor = [d3Color.r / 255.0, d3Color.g / 255.0, d3Color.b / 255.0];
        console.log(surfaceColor);
        requestAnimationFrame(paint);

    }

}
