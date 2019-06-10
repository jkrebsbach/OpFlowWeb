/**
 * /bundleadmin.html page.
 */
define(['jquery',
    'handlebars',
    'moment',
    'lodash',
    'datepicker',
    'select2',
    'opflow/model/lookups', 
    'text!opflow/view/sales-tool/input-header-template.html'],
    function ($, hbr, moment, lodash, datepicker, select2, lookups, headerTemplate) {

        var compiledHeaderTemplate = hbr.compile(headerTemplate);

        var trayBase = 200000;
        var cardBase = 50000;
        var improvementBase = 50000;

        var sustainmentBase = 60000;

        var internalTrayStaffing = 0;
        var vendorTrayStaffing = 0;
        var cardStaffing = 0;
        var improvementStaffing = 0;

        /**
         * Initialize the page.
         * @return void
         */
        var init = function() {

            $('.main-content-row').on("click", '#generate-value-btn', function(e) {
                generateValue();
            });
            $('.main-content-row').on("change", '#subscription-scale', function(e) {
                generateValue();
            });

            refreshPage();
        };

        var generateLabor = function() {
            var internalRate = $('#internal-rate').val();
            var externalRate = $('#external-rate').val();

            $.each($('.fte-cost-table tr'), function(idx, row) {
                var $row = $(row);
                var internalQty = $row.find('.internal-qty').text();
                var externalQty = $row.find('.external-qty').text();

                var $fteCost = $row.find('.fte-cost');
                var months = $fteCost.data('months');

                var fteCost = externalQty * 160 * externalRate * months + internalQty * 160 * internalRate * months;
                $fteCost.text('$' + fteCost.toLocaleString())
                    .data('cost', fteCost); 
            });
            
            internalTrayStaffing = $('#fte-cost-1').data('cost');
            vendorTrayStaffing = $('#vendor-cost-1').data('cost');
            cardStaffing = $('#card-cost-1').data('cost');
            improvementStaffing = $('#improve-cost-1').data('cost');
        };

        var generateMetrics = function() {
            $('.sustain').text('$' + sustainmentBase.toLocaleString());

            var scale = $('#subscription-scale').val();

            var internalRate = $('#internal-rate').val();
            var externalRate = $('#external-rate').val();

            var trayCost = trayBase * scale;
            var cardCost = cardBase * scale;
            var improvementCost = improvementBase * scale;

            $('#int-tray-cost').text('$' + trayCost.toLocaleString());
            $('#card-rat-cost').text('$' + cardCost.toLocaleString());
            $('#improve-cost').text('$' + improvementCost.toLocaleString());

            var subCost = trayCost + cardCost + improvementCost;
            $('#sub-cost').text('$' + subCost.toLocaleString());

            // Year 1
            $('#int-tray-staffing').text('$' + internalTrayStaffing.toLocaleString());
            $('#vend-tray-staffing').text('$' + vendorTrayStaffing.toLocaleString());

            var subStaffing = internalTrayStaffing + vendorTrayStaffing;
            $('#sub-year-1').text('$' + subStaffing.toLocaleString());

            var yearTotal = subCost + subStaffing;
            $('#tot-year-1').text('$' + yearTotal.toLocaleString());


            // Year 2
            $('#card-staffing').text('$' + cardStaffing.toLocaleString());
            $('#improve-staffing').text('$' + improvementStaffing.toLocaleString());


            var subYear2 = cardStaffing + improvementStaffing + sustainmentBase;
            $('#sub-year-2').text('$' + subYear2.toLocaleString());

            yearTotal = subCost + (subYear2 * 0.8);
            $('#tot-year-2').text('$' + yearTotal.toLocaleString());
        };

        var projectSavings = function(index) {
            var numCases = parseInt($('#case-count').val());
            var duration = parseInt($('#duration').val());
            var maintenance = parseInt($('#maintenance').val());
            var coverage = parseFloat($('#coverage').val()) * 0.01;

            var strPersonnelCost = $('#personnel-' + index).text();
            var strInstrumentReduction = $('#instrument-' + index).text();
            var strDisposables = $('#disposable-' + index).text();
            
            var personnelCost = parseFloat(strPersonnelCost.replace(/[^0-9 | ^.]/g, ''));
            var instrumentReduction = parseFloat(strInstrumentReduction.replace(/[^0-9 | ^.]/g, ''));
            var disposables = parseFloat(strDisposables.replace(/[^0-9 | ^.]/g, ''));

            var savings = numCases * instrumentReduction * coverage +
                numCases * disposables +
                personnelCost +
                maintenance * 0.2 * coverage;

            return savings * duration;
        };

        var generateValue = function() {
            generateLabor();
            generateMetrics();

            var savings1 = projectSavings('1');
            var savings2 = projectSavings('2');
            var savings3 = projectSavings('3');

            $('#savings-1').text('$' + savings1.toLocaleString());
            $('#savings-2').text('$' + savings2.toLocaleString());
            $('#savings-3').text('$' + savings3.toLocaleString());

            var totalCost = _.sumBy($('.tot-year'), function(o) {
                return parseFloat($(o).text().replace(/[^0-9 | ^.]/g, ''));
            });
            $('.tot-cost').text('$' + totalCost.toLocaleString());

            $('#roi-1').text((savings1 / totalCost * 100).toLocaleString() + '%');
            $('#roi-2').text((savings2 / totalCost * 100).toLocaleString() + '%');
            $('#roi-3').text((savings3 / totalCost * 100).toLocaleString() + '%');
            
            $('#net-1').text('$' + (savings1 - totalCost).toLocaleString());
            $('#net-2').text('$' + (savings2 - totalCost).toLocaleString());
            $('#net-3').text('$' + (savings3 - totalCost).toLocaleString());
        };

        var refreshPage = function() {
            lookups.getStates(function(data) {
                $('#input-header').html(compiledHeaderTemplate(data));
                generateValue();
            });
        };

        // Initialize the page.
        init();

        // Public API
        return {};
    });