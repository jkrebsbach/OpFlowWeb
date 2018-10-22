/**
 * /case-overview.html page.
 */
define(['jquery',
        'handlebars',
        'moment',
        'datepicker',
        'opflow/model/schedule',
        'opflow/model/administration',
        'text!opflow/view/caseoverview/app-content-header.html',
        'text!opflow/view/caseoverview/list.html'],
    function ($, hbr, moment, datepicker, schedule, administration, headerTemplate, listTemplate) {


        /**
         * Initialize the page.
         * @return void
         */
        var init = function() {
            // Asynchronously load and compile the content-app-header template for this page.
            var context = { opflow: OpFlow };

            $('#content-app-heading').on('click', '#searchButton', function(e) {
                loadOverview();
            });


            $("#content-app-heading").on("click", '#clearButton', function () {
                $("select").val('');
            });

            refreshPage();
        };

        /**
         * Allow administrators to edit a specialty.
         * @param e
         */
        var refreshPage = function (e) {
            var compiledHeaderTemplate = hbr.compile(headerTemplate);
            var $headerPanel = $('#content-app-heading');

            schedule.getHeader(function(data) {
                $headerPanel.append(compiledHeaderTemplate(data));

                $(".datepicker").datetimepicker({
                    format: 'MM/DD/YYYY'
                });

                var today = moment().format('MM/DD/YYYY');
                var lastMonth = moment().add(-1, 'M').format('MM/DD/YYYY');
                $('#begin-date').val(lastMonth);
                $('#end-date').val(today);

                loadOverview();
            });
        };

        // Initialize the page.
        init();


        var loadOverview = function () {
            var $listPanel = $('#search-list-target');

            var beginDate = $('#begin-date').val();
            var endDate = $('#end-date').val();
            var specialtyId = $('#specialty').val();
            var bundleId = $('#bundle').val();
            
            administration.caseOverview(beginDate, endDate, specialtyId, bundleId, function (data) {

                var cardListTemplate = hbr.compile(listTemplate);
                $listPanel.html(cardListTemplate(data));
            });
        };

        // Public API
        return {};
    });