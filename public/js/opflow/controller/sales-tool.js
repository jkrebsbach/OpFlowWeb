/**
 * /bundleadmin.html page.
 */
define(['jquery',
    'handlebars',
    'moment',
    'lodash',
    'datepicker',
    'select2',
    'opflow/model/bundles', 
    'text!opflow/view/bundleadmin/app-content-header.html',
    'text!opflow/view/bundleadmin/list.html'],
    function ($, hbr, moment, lodash, datepicker, select2, bundle, template, listTemplate) {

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

            var numCases = $('#case-count').val();
            var duration = $('#duration').val();
            var maintenance = $('#maintenance').val();
            var coverage = $('#coverage').val();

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

        var generateValue = function() {
            generateLabor();
            generateMetrics();
           

            $('#savings-1').text('$ABC');
            $('#savings-2').text('$ABC');
            $('#savings-3').text('$ABC');
        };

        var refreshPage = function() {
            generateValue();
        };

        // Initialize the page.
        init();

        // Public API
        return {};
    });