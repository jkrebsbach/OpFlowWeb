/**
 * /surgery.html page.
 */
define([
    'jquery',
    'moment',
    'datepicker',
    'handlebars',
    'lodash',
    'select2',
    'opflow/controller/counts-partial',
    'text!opflow/view/counts/edit-counts-template.html'
    ], function (
        $,
        moment,
        datepicker,
        hbr,
        lodash,
        select2,
        countsPartial,
        editCountsTemplate
    ) {
        var surgeryId = window.currentSurgeryId();

        var compiledCountsTemplate = hbr.compile(editCountsTemplate);
        
        /**
             * Initialize the page.
             * @return void
             */
        var init = function () {
            var context = {};
            $('#counts-pnl').html(compiledCountsTemplate(context));

            $('#update-use-count-btn').on('click', function (e) {
                countsPartial.updateSurgeryItemUseCounts();
            });

            countsPartial.init();

            // Populate the page with data
            refreshPage();
        };


        /**
         * Refresh all tabs on the page.
         */
        var refreshPage = function () {
        };

        // Initialize the page.
        init();

        // Public API
        return {};
    });