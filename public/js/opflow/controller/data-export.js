/**
 * /useradmin.html page.
 */
define(['jquery', 
        'handlebars', 
        'moment',
    'datepicker',
    'downloadjs',
    'opflow/model/administration',
    'opflow/model/specialty',
        'text!opflow/view/data-export/list.html' ], 
    function ($, hbr, moment, datepicker, downloadjs, administration, specialty,
        listTemplate) {

    var init = function () {

        $(".main-content-row").on("click", '.data-export-btn', exportData);
        
        $('.datepicker').datetimepicker({
            format: 'MM/DD/YYYY'
        });

        refreshPage();
    };

    var refreshPage = function() {
        getSpecialtyList();
    };

    function getSpecialtyList() {
        specialty.get(
            function (data) {
                var $specialty = $('.specialty-filter');

                $specialty.empty();
                $specialty.append($('<option>', {
                    value: '',
                    text: 'Filter...'
                }));
                $.each(data, function (i, item) {
                    $specialty.append($('<option>', {
                        value: item.SpecialtyID,
                        text: item.SpecialtyDescription
                    }));
                });
            }
        );
    }

        var exportData = function (e) {
            var $container = $(this).closest('.tab-pane');
            var exportType = $(this).data('type');

            var startDate = $container.find('.start-date').val();
            var endDate = $container.find('.end-date').val();
            var specialtyId = $container.find('.specialty-filter').val();

            $('#please-wait-modal').modal('show');
            administration.getDataExport(startDate, endDate, specialtyId, exportType, function (data) {
                $('#please-wait-modal').modal('hide');

                var filename = exportType + '_EXPORT.csv';
                var contentType = 'data: application/csv';
                download(data, filename, contentType);
            });
        };
       

    // Initialize the page.
    init();

    // Public API
    return {};
});