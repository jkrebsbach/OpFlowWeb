/**
 * /bundleadmin.html page.
 */
define(['jquery',
    'handlebars',
    'downloadjs',
    'moment',
    'lodash',
    'datepicker',
    'select2',
    'opflow/model/lookups', 
    'opflow/model/sales', 
    'text!opflow/view/sales-tool/input-header-template.html'],
    function ($, hbr, downloadjs, moment, lodash, datepicker, select2, lookups, sales, headerTemplate) {

        var compiledHeaderTemplate = hbr.compile(headerTemplate);

        var trayBase = 200000;
        var cardBase = 50000;
        var improvementBase = 50000;

        var sustainmentBase = 60000;

        var internalTrayStaffing = 0;
        var vendorTrayStaffing = 0;
        var cardStaffing = 0;
        var improvementStaffing = 0;

        var totalCost = 0;

        /**
         * Initialize the page.
         * @return void
         */
        var init = function() {

            $('.main-content-row').on("click", '#generate-value-btn', function(e) {
                generateValue();
            });
            $('#tbl-labor-allocation').on("change", 'select', function(e) {
                generateValue();
            });
            
            $('.main-content-row').on("click", '#export-pdf-btn', function(e) {
                exportPDF();
            });
            refreshPage();
        };

        var generateLabor = function() {
            var internalRate = $('#internal-rate').val();
            var externalRate = $('#external-rate').val();
            var $filters = $('#tbl-labor-allocation');

            $.each($('.fte-cost-table'), function(idx, tbl) {
                var $tbl = $(tbl);
                var $tblFilters = $filters.find('.labor-' + $tbl.data('type'));

                var include = $tblFilters.find('.include-option').val();
                var duration = $tblFilters.find('.include-duration').val();
                var start = $tblFilters.find('.include-begin').val();

                $.each($tbl.find('tr'), function(idx, row) {
                    var $row = $(row);
                    var internalQty = $row.find('.internal-qty').text();
                    var externalQty = $row.find('.external-qty').text();

                    var $fteCost = $row.find('.fte-cost');
                    var months = duration * 12;

                    $row.find('.duration').text(months);

                    var fteCost = 0;
                    if (include == 'Y') {
                        $tbl.show();
                        fteCost = externalQty * 160 * externalRate * months + internalQty * 160 * internalRate * months;
                    } else {
                        $tbl.hide();
                    }
                    $fteCost.text('$' + fteCost.toLocaleString())
                        .data('cost', fteCost); 
                });
            });
            
            internalTrayStaffing = $('#fte-cost-1').data('cost');
            vendorTrayStaffing = $('#vendor-cost-1').data('cost');
            cardStaffing = $('#card-cost-1').data('cost');
            improvementStaffing = $('#improve-cost-1').data('cost');
        };

        var calculateScale = function() {
            var numCases = parseInt($('#case-count').val());
            var $subscription = null;

            $.each($('.subscription'), function(idx, subscription) {
                if ($subscription != null)
                    return false;

                var $currSub = $(subscription);
                var maxRange = $currSub.data('max');
                
                if (maxRange >= numCases)
                    $subscription = $currSub;
            });

            return $subscription;
        };

        var generateMetrics = function() {
            $('.sustain').text('$' + sustainmentBase.toLocaleString());

            var scale = calculateScale();

            var internalRate = $('#internal-rate').val();
            var externalRate = $('#external-rate').val();

            var trayCost = parseInt(scale.find('[data-type="tray"]').text().replace(/,/g, ""));
            var cardCost = parseInt(scale.find('[data-type="card"]').text().replace(/,/g, ""));
            var vendorCost = 0;
            var improvementCost = parseInt(scale.find('[data-type="improve"]').text().replace(/,/g, ""));

            var $trayData = $('.cost-data[data-type="tray"]');
            var $vendorData = $('.cost-data[data-type="vendor"]');
            var $cardData = $('.cost-data[data-type="card"]');
            var $improvementData = $('.cost-data[data-type="improve"]');
            var $subtotalData = $('.cost-data[data-type="subtotal"]');
            var $totalData = $('.cost-data[data-type="total"]');

            var $filter = $('#tbl-labor-allocation');
            var trayUse = $filter.find('.labor-internal').find('.include-option').val();
            var vendorUse = $filter.find('.labor-vendor').find('.include-option').val();
            var cardUse = $filter.find('.labor-card').find('.include-option').val();
            var improveUse = $filter.find('.labor-improvement').find('.include-option').val();
            
            var trayDuration = $filter.find('.labor-internal').find('.include-duration').val();
            var vendorDuration = $filter.find('.labor-vendor').find('.include-duration').val();
            var cardDuration = $filter.find('.labor-card').find('.include-duration').val();
            var improveDuration = $filter.find('.labor-improvement').find('.include-duration').val();
            
            var trayYear = trayUse == 'N' ? 'N/A' :
                $filter.find('.labor-internal').find('.include-begin').val();
            var vendorYear = vendorUse == 'N' ? 'N/A' :
                $filter.find('.labor-vendor').find('.include-begin').val();
            var cardYear = cardUse == 'N' ? 'N/A' :
                $filter.find('.labor-card').find('.include-begin').val();
            var improveYear = improveUse == 'N' ? 'N/A' :
                $filter.find('.labor-improvement').find('.include-begin').val();
            
            var trayEnd = trayYear + trayDuration;
            var vendorEnd = vendorYear + vendorDuration;
            var cardEnd = cardYear + cardDuration;
            var improveEnd = improveYear + improveDuration;

            $trayData.find('.deploy').text(trayYear);
            $vendorData.find('.deploy').text(vendorYear);
            $cardData.find('.deploy').text(cardYear);
            $improvementData.find('.deploy').text(improveYear);

            $trayData.find('.cost').text('$' + trayCost.toLocaleString());
            //$vendorData.find('.cost').text('$' + vendorCost.toLocaleString());
            $cardData.find('.cost').text('$' + cardCost.toLocaleString());
            $improvementData.find('.cost').text('$' + improvementCost.toLocaleString());

            var subCost = trayCost + cardCost + improvementCost;
            $subtotalData.find('.cost').text('$' + subCost.toLocaleString());

            totalCost = 0;
            for (var index = 1; index <= 5; index++) {
                var subtotal = 0;
                var yearTotal = 0;
                var yearToken = '[data-year="' + index + '"]';
                
                if (index >= trayYear) {
                    var trayVal = index >= (trayYear + 2) ? trayCost / 2 : trayCost;

                    $trayData.find(yearToken).text('$' + internalTrayStaffing.toLocaleString());
                    
                    yearTotal += trayVal;
                    subtotal += internalTrayStaffing;
                } else {
                    $trayData.find(yearToken).text('');
                }

                if (index >= vendorYear) {
                    var vendorVal = index >= (vendorYear + 2) ? vendorCost / 2 : vendorCost;

                    $vendorData.find(yearToken).text('$' + vendorTrayStaffing.toLocaleString());
                    
                    yearTotal += vendorVal;
                    subtotal += vendorTrayStaffing;
                } else {
                    $vendorData.find(yearToken).text('');
                }

                if (index >= cardYear) {
                    var cardVal = index >= (cardYear + 2) ? cardCost / 2 : cardCost;

                    $cardData.find(yearToken).text('$' + cardStaffing.toLocaleString());

                    yearTotal += cardVal;
                    subtotal += cardStaffing;
                } else {
                    $cardData.find(yearToken).text('');
                }

                if (index >= improveYear) {
                    var improveVal = index >= (improveYear + 2) ? improvementCost / 2 : improvementCost;

                    $improvementData.find(yearToken).text('$' + improveVal.toLocaleString());

                    yearTotal += improveVal;
                    subtotal += cardStaffing;
                } else {
                    $improvementData.find(yearToken).text('');
                }
                
                $('#vend-tray-staffing').text('$' + vendorTrayStaffing.toLocaleString());

                $subtotalData.find(yearToken).text('$' + subtotal.toLocaleString());

                yearTotal += subtotal;
                $totalData.find(yearToken).text('$' + yearTotal.toLocaleString());

                totalCost += yearTotal;
            }
        };

        var exportPDF = function() {
            var salesModel = {
                SystemName: $('#system-name').val(),
                HospitalName: $('#hospital-name').val(),
                City: $('#hospital-city').val(),
                State: $('#hospital-state').val(),
                ContactName: $('#hospital-contact').val(),
                Salesperson: $('#hospital-sales').val(),
                CaseCount: $('#case-count').val(),
                SpdLaborRate: $('#internal-rate').val(),
                ContractDuration: $('#duration').val(),
                AnnualMaintenance: $('#maintenance').val(),
                Depreciation: $('#tray-depreciation').val(),
                TrayCount: $('#tray-count').val(),
                InstrumentAvg: $('#tray-instruments').val(),
                TrayYear: $('tr[data-type="tray"] .deploy').val(),
                VendorYear: $('tr[data-type="vendor"] .deploy').val(),
                CardYear: $('tr[data-type="card"] .deploy').val(),
                ImproveYear: $('tr[data-type="improve"] .deploy').val()
            };

            $('#please-wait-modal').modal('show');
            sales.exportPDF(salesModel, function(data) {
                $('#please-wait-modal').modal('hide');

                var filename = 'SalesEstimate.pdf';
                var contentType = 'data: application/pdf';
                download(data, filename, contentType);
            });
        };

        var projectSavings = function(index) {
            var ratios = [.2, .3, .4];
            var ratio = ratios[index - 1];

            var spdRatios = [.5, .75, 1.0];
            var spdRatio = spdRatios[index - 1];

            var disposableRatios = [15, 30, 45];
            var disposableRatio = disposableRatios[index - 1];

            var numCases = parseInt($('#case-count').val());
            var duration = parseInt($('#duration').val());
            var maintenance = parseInt($('#maintenance').val());
            var coverage = parseFloat($('#coverage').val()) * 0.01;

            var strPersonnelCost = $('#spd-total').val();
            
            var personnelCost = parseFloat(strPersonnelCost.replace(/[^0-9 | ^.]/g, '')) * ratio * spdRatio;
            var instrumentRepair = maintenance * ratio;
            var disposables = disposableRatio * numCases;

            $('#personnel-' + index).text('$' + personnelCost.toLocaleString());
            $('#instrument-' + index).text('$' + instrumentRepair.toLocaleString());
            $('#disposable-' + index).text('$' + disposables.toLocaleString());

            var savings = personnelCost +
                instrumentRepair +
                disposables;

            return savings * duration;
        };

        var generateValue = function() {
            generateLabor();
            generateMetrics();

            var savings1 = projectSavings(1);
            var savings2 = projectSavings(2);
            var savings3 = projectSavings(3);

            $('#savings-1').text('$' + savings1.toLocaleString());
            $('#savings-2').text('$' + savings2.toLocaleString());
            $('#savings-3').text('$' + savings3.toLocaleString());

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