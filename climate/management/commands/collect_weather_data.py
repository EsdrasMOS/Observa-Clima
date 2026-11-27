from datetime import date, timedelta

from django.core.management.base import BaseCommand, CommandError
from django.utils import timezone

from pipeline.extract import fetch_historical_data, ExtractError
from pipeline.validate import validate_daily_data, ValidationError
from pipeline.transform import transform_to_dataframe, TransformError
from pipeline.load import load_to_database, LoadError

import logging

# Configuração do logger
logger = logging.getLogger(__name__)

# Coleta dados meteorológicos de Recife.
class Command(BaseCommand):    
    help = 'Coleta dados meteorológicos de Recife via API Open-Meteo e salva no banco'
    # Argumentos opcionais para o comando.
    def add_arguments(self, parser):
        parser.add_argument(
            '--days',
            type=int,
            default=90,
            help='Número de dias para coletar (padrão: 90)'
        )
        parser.add_argument(
            '--city',
            type=str,
            default='recife',
            help='Nome da cidade (padrão: recife)'
        )
    # Método principal executado quando o comando é chamado
    def handle(self, *args, **options):
        days = options['days']
        city = options['city']
        
        self.stdout.write(self.style.SUCCESS(f'Iniciando coleta de dados para {city}...'))
        self.stdout.write(f'Período: últimos {days} dias')
        
        # Calcula o intervalo de datas
        end_date = date.today()
        start_date = end_date - timedelta(days=days)
        
        start_str = start_date.strftime('%Y-%m-%d')
        end_str = end_date.strftime('%Y-%m-%d')
        
        self.stdout.write(f'Data inicial: {start_str}')
        self.stdout.write(f'Data final: {end_str}')
        self.stdout.write('-' * 60)
        
        try:
            self.stdout.write('Extraindo dados da API Open-Meteo...')
            try:
                raw_data = fetch_historical_data(city, start_str, end_str)
                num_days = len(raw_data['daily']['time'])
                self.stdout.write(self.style.SUCCESS(f'{num_days} dias extraídos'))
                logger.info(f'Extração concluída: {num_days} dias para {city}')
            except ExtractError as e:
                raise CommandError(f'Erro na extração: {e}')
            
            self.stdout.write('Validando dados...')
            try:
                validate_daily_data(raw_data)
                self.stdout.write(self.style.SUCCESS('Dados validados'))
                logger.info('Validação concluída com sucesso')
            except ValidationError as e:
                raise CommandError(f'Erro na validação: {e}')
            
            self.stdout.write('Transformando dados...')
            try:
                df = transform_to_dataframe(raw_data)
                self.stdout.write(self.style.SUCCESS(f'DataFrame criado com {len(df)} registros'))
                logger.info(f'Transformação concluída: {len(df)} registros')
            except TransformError as e:
                raise CommandError(f'Erro na transformação: {e}')
            
            self.stdout.write('Carregando no banco de dados...')
            try:
                records_saved = load_to_database(df, city_name=city.capitalize())
                self.stdout.write(self.style.SUCCESS(f'{records_saved} registros salvos/atualizados'))
                logger.info(f'Carga concluída: {records_saved} registros para {city}')
            except LoadError as e:
                raise CommandError(f'Erro na carga: {e}')
            
            self.stdout.write('-' * 60)
            self.stdout.write(self.style.SUCCESS('Coleta concluída com sucesso!'))
            logger.info(f'Coleta finalizada para {city} em {timezone.now()}')
            
        except CommandError as e:
            self.stderr.write(self.style.ERROR(f'ERRO: {e}'))
            logger.error(f'Erro durante a coleta: {e}')
            raise
        except Exception as e:
            self.stderr.write(self.style.ERROR(f'ERRO INESPERADO: {e}'))
            logger.error(f'Erro inesperado durante a coleta: {e}', exc_info=True)
            raise CommandError(f'Erro inesperado: {e}')